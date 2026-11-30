import { AbstractLazilyEncodableSection } from "./AbstractLazilyEncodableSection.js";
import { CompressedBase64UrlEncoder } from "../base64/CompressedBase64UrlEncoder.js";
import { FixedIntegerEncoder } from "../datatype/encoder/FixedIntegerEncoder.js";
import { UsNatField } from "../field/UsNatField.js";
import { EncodableSegment } from "../segment/EncodableSegment.js";
import { UsNatCoreSegment } from "../segment/UsNatCoreSegment.js";
import { UsNatGpcSegment } from "../segment/UsNatGpcSegment.js";
import { UsNatV3CoreSegment } from "../segment/UsNatV3CoreSegment.js";
import { UsNatV3GpcSegment } from "../segment/UsNatV3GpcSegment.js";

export class UsNat extends AbstractLazilyEncodableSection {
  public static readonly ID = 7;
  public static readonly VERSION = 3;
  public static readonly NAME = "usnat";

  constructor(encodedString?: string) {
    super();
    if (encodedString && encodedString.length > 0) {
      this.decode(encodedString);
    }
  }

  //Overriden
  public getId(): number {
    return UsNat.ID;
  }

  //Overriden
  public getName(): string {
    return UsNat.NAME;
  }

  //Override
  public getVersion(): number {
    return this.getFieldValue(UsNatField.VERSION);
  }

  //Overriden
  protected initializeSegments(): EncodableSegment[] {
    let segments: EncodableSegment[] = [];
    segments.push(new UsNatV3CoreSegment());
    segments.push(new UsNatV3GpcSegment());
    return segments;
  }

  private initializeLegacySegments(): EncodableSegment[] {
    let segments: EncodableSegment[] = [];
    segments.push(new UsNatCoreSegment());
    segments.push(new UsNatGpcSegment());
    return segments;
  }

  /**
   * Version 3 strings begin with the 6 bit SectionId (7) while version 1 and 2 strings begin with
   * the 6 bit Version (1 or 2). Undecodable input is treated as legacy so the error surfaces lazily.
   */
  private isLegacyEncoding(encodedCoreSegment: string): boolean {
    try {
      let bitString = CompressedBase64UrlEncoder.getInstance().decode(encodedCoreSegment);
      return FixedIntegerEncoder.decode(bitString.substring(0, 6)) !== UsNatV3CoreSegment.SECTION_ID;
    } catch (e) {
      return true;
    }
  }

  //Overriden
  protected decodeSection(encodedString: string): EncodableSegment[] {
    if (encodedString == null || encodedString.length === 0) {
      return this.initializeSegments();
    }

    let encodedSegments = encodedString.split(".");

    if (!this.isLegacyEncoding(encodedSegments[0])) {
      let segments: EncodableSegment[] = this.initializeSegments();
      segments[0].decode(encodedSegments[0]);
      if (encodedSegments.length > 1) {
        segments[1].decode(encodedSegments[1]);
      }
      return segments;
    }

    let segments: EncodableSegment[] = this.initializeLegacySegments();
    segments[0].decode(encodedSegments[0]);
    if (encodedSegments.length > 1) {
      segments[1].setFieldValue(UsNatField.GPC_SEGMENT_INCLUDED, true);
      segments[1].decode(encodedSegments[1]);
    } else {
      segments[1].setFieldValue(UsNatField.GPC_SEGMENT_INCLUDED, false);
    }
    return segments;
  }

  // Overriden
  protected encodeSection(segments: EncodableSegment[]): string {
    let encodedSegments: string[] = [];

    if (segments.length >= 1) {
      encodedSegments.push(segments[0].encode());
      if (segments.length >= 2) {
        if (segments[1] instanceof UsNatV3GpcSegment) {
          encodedSegments.push(segments[1].encode());
        } else if (segments[1].getFieldValue(UsNatField.GPC_SEGMENT_INCLUDED) === true) {
          encodedSegments.push(segments[1].encode());
        }
      }
    }

    return encodedSegments.join(".");
  }
}
