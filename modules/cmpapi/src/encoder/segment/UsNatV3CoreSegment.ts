import { AbstractBase64UrlEncoder } from "../base64/AbstractBase64UrlEncoder.js";
import { CompressedBase64UrlEncoder } from "../base64/CompressedBase64UrlEncoder.js";
import { BitStringEncoder } from "../bitstring/BitStringEncoder.js";
import { EncodableFibonacciIntegerRange } from "../datatype/EncodableFibonacciIntegerRange.js";
import { EncodableFixedInteger } from "../datatype/EncodableFixedInteger.js";
import { Predicate } from "../datatype/validate/Predicate.js";
import { DecodingError } from "../error/DecodingError.js";
import { EncodableBitStringFields } from "../field/EncodableBitStringFields.js";
import { USNAT_V3_CORE_SEGMENT_FIELD_NAMES } from "../field/UsNatField.js";
import { UsNatField } from "../field/UsNatField.js";
import { AbstractLazilyEncodableSegment } from "./AbstractLazilyEncodableSegment.js";

/**
 * Section header (SectionId, Version, SubSections) followed by the Core subsection fields of
 * US National version 3.
 */
export class UsNatV3CoreSegment extends AbstractLazilyEncodableSegment<EncodableBitStringFields> {
  public static readonly SECTION_ID = 7;
  public static readonly VERSION = 3;
  public static readonly SUB_SECTIONS = [1];

  private base64UrlEncoder: AbstractBase64UrlEncoder = CompressedBase64UrlEncoder.getInstance();
  private bitStringEncoder: BitStringEncoder = BitStringEncoder.getInstance();

  constructor(encodedString?: string) {
    super();
    if (encodedString) {
      this.decode(encodedString);
    }
  }

  // overriden
  public getFieldNames(): string[] {
    return USNAT_V3_CORE_SEGMENT_FIELD_NAMES;
  }

  // overriden
  protected initializeFields(): EncodableBitStringFields {
    const integerRangeValidator = (min: number, max: number): Predicate<number> =>
      new (class implements Predicate<number> {
        test(n: number): boolean {
          return Number.isInteger(n) && n >= min && n <= max;
        }
      })();

    const subSectionsValidator = new (class implements Predicate<number[]> {
      test(l: number[]): boolean {
        return l.length === UsNatV3CoreSegment.SUB_SECTIONS.length && l.every((n, i) => n === UsNatV3CoreSegment.SUB_SECTIONS[i]);
      }
    })();

    let fields: EncodableBitStringFields = new EncodableBitStringFields();
    fields.put(
      UsNatField.SECTION_ID.toString(),
      new EncodableFixedInteger(6, UsNatV3CoreSegment.SECTION_ID).withValidator(
        integerRangeValidator(UsNatV3CoreSegment.SECTION_ID, UsNatV3CoreSegment.SECTION_ID)
      )
    );
    fields.put(
      UsNatField.VERSION.toString(),
      new EncodableFixedInteger(6, UsNatV3CoreSegment.VERSION).withValidator(
        integerRangeValidator(UsNatV3CoreSegment.VERSION, UsNatV3CoreSegment.VERSION)
      )
    );
    fields.put(
      UsNatField.SUB_SECTIONS.toString(),
      new EncodableFibonacciIntegerRange(UsNatV3CoreSegment.SUB_SECTIONS).withValidator(subSectionsValidator)
    );
    fields.put(
      UsNatField.MSPA_VERSION.toString(),
      new EncodableFixedInteger(6, 0).withValidator(integerRangeValidator(0, 63))
    );
    fields.put(
      UsNatField.MSPA_NOTICE.toString(),
      new EncodableFixedInteger(2, 1).withValidator(integerRangeValidator(1, 2))
    );
    fields.put(
      UsNatField.MSPA_OPT_OUT.toString(),
      new EncodableFixedInteger(2, 0).withValidator(integerRangeValidator(0, 2))
    );
    fields.put(
      UsNatField.MSPA_ID.toString(),
      new EncodableFixedInteger(14, 0).withValidator(integerRangeValidator(0, 16383))
    );
    return fields;
  }

  // overriden
  protected encodeSegment(fields: EncodableBitStringFields): string {
    let bitString: string = this.bitStringEncoder.encode(fields, this.getFieldNames());
    let encodedString: string = this.base64UrlEncoder.encode(bitString);
    return encodedString;
  }

  // overriden
  protected decodeSegment(encodedString: string, fields: EncodableBitStringFields): void {
    if (encodedString == null || encodedString.length === 0) {
      this.fields.reset(fields);
    }
    try {
      let bitString: string = this.base64UrlEncoder.decode(encodedString);
      this.bitStringEncoder.decode(bitString, this.getFieldNames(), fields);
    } catch (e) {
      throw new DecodingError("Unable to decode UsNatV3CoreSegment '" + encodedString + "'");
    }
  }
}
