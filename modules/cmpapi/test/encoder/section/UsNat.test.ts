import { expect } from "chai";
import { UsNatField } from "../../../src/encoder/field/UsNatField";
import { UsNat } from "../../../src/encoder/section/UsNat";

describe("manifest.section.UsNat", (): void => {
  describe("version 3", (): void => {
    it("should encode default to HDABYCAAAA.QA", (): void => {
      let usNat = new UsNat();
      expect(usNat.encode()).to.eql("HDABYCAAAA.QA");
    });

    it("should default the header and core fields", (): void => {
      let usNat = new UsNat();
      expect(usNat.toObj()).to.eql({
        SectionId: 7,
        Version: 3,
        SubSections: [1],
        MspaVersion: 0,
        MspaNotice: 1,
        MspaOptOut: 0,
        MspaId: 0,
        SubsectionType: 1,
        Gpc: false,
      });
      expect(usNat.getVersion()).to.eql(3);
    });

    it("should encode to HDABYs__4A.YA", (): void => {
      let usNat = new UsNat();
      usNat.setFieldValue(UsNatField.MSPA_VERSION, 5);
      usNat.setFieldValue(UsNatField.MSPA_NOTICE, 2);
      usNat.setFieldValue(UsNatField.MSPA_OPT_OUT, 1);
      usNat.setFieldValue(UsNatField.MSPA_ID, 16383);
      usNat.setFieldValue(UsNatField.GPC, true);
      expect(usNat.encode()).to.eql("HDABYs__4A.YA");
    });

    it("should encode to HDABYKCaQA.QA", (): void => {
      let usNat = new UsNat();
      usNat.setFieldValue(UsNatField.MSPA_VERSION, 1);
      usNat.setFieldValue(UsNatField.MSPA_ID, 1234);
      expect(usNat.encode()).to.eql("HDABYKCaQA.QA");
    });

    it("should decode HDABYs__4A.YA", (): void => {
      let usNat = new UsNat("HDABYs__4A.YA");
      expect(usNat.getFieldValue(UsNatField.SECTION_ID)).to.eql(7);
      expect(usNat.getFieldValue(UsNatField.VERSION)).to.eql(3);
      expect(usNat.getFieldValue(UsNatField.SUB_SECTIONS)).to.eql([1]);
      expect(usNat.getFieldValue(UsNatField.MSPA_VERSION)).to.eql(5);
      expect(usNat.getFieldValue(UsNatField.MSPA_NOTICE)).to.eql(2);
      expect(usNat.getFieldValue(UsNatField.MSPA_OPT_OUT)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.MSPA_ID)).to.eql(16383);
      expect(usNat.getFieldValue(UsNatField.SUBSECTION_TYPE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.GPC)).to.eql(true);
      expect(usNat.getVersion()).to.eql(3);
    });

    it("should decode HDABYKCaQA.QA", (): void => {
      let usNat = new UsNat("HDABYKCaQA.QA");
      expect(usNat.getFieldValue(UsNatField.MSPA_VERSION)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.MSPA_NOTICE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.MSPA_OPT_OUT)).to.eql(0);
      expect(usNat.getFieldValue(UsNatField.MSPA_ID)).to.eql(1234);
      expect(usNat.getFieldValue(UsNatField.GPC)).to.eql(false);
    });

    it("should always include the GPC subsection", (): void => {
      let usNat = new UsNat("HDABYCAAAA");
      usNat.setFieldValue(UsNatField.MSPA_ID, 1234);
      usNat.setIsDirty(true);
      expect(usNat.encode()).to.eql("HDABYCCaQA.QA");
    });

    it("should not expose version 1 and 2 fields", (): void => {
      let usNat = new UsNat();
      expect(usNat.hasField(UsNatField.SALE_OPT_OUT)).to.eql(false);
      expect(usNat.hasField(UsNatField.GPC_SEGMENT_INCLUDED)).to.eql(false);
      expect(function () {
        usNat.setFieldValue(UsNatField.SALE_OPT_OUT, 1);
      }).to.throw();
    });

    it("should throw an error if invalid values are set", (): void => {
      let usNat = new UsNat();

      expect(() => usNat.setFieldValue(UsNatField.SECTION_ID, 8)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.VERSION, 2)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SUB_SECTIONS, [])).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SUB_SECTIONS, [1, 2])).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_VERSION, 64)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_NOTICE, 0)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_NOTICE, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_OPT_OUT, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_ID, -1)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_ID, 16384)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_ID, 1.5)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SUBSECTION_TYPE, 2)).to.throw();
    });

    it("should throw Error on garbage", (): void => {
      expect(function () {
        new UsNat("H").getFieldValue(UsNatField.MSPA_ID);
      }).to.throw("Unable to decode UsNatV3CoreSegment 'H'");
    });
  });

  describe("versions 1 and 2", (): void => {
    const LEGACY_DEFAULT = "CAAAAAAAAABA.QA";

    const decodeLegacyDefault = (): UsNat => new UsNat(LEGACY_DEFAULT);

    // Mirrors GppModel, which marks the section dirty after setting a field on a decoded section.
    const reencode = (usNat: UsNat): string => {
      usNat.setIsDirty(true);
      return usNat.encode();
    };

    it("should re-encode a decoded legacy string unchanged", (): void => {
      let usNat = new UsNat("CVVVkkkkkpFY.YA");
      usNat.setFieldValue(UsNatField.GPC, true);
      expect(reencode(usNat)).to.eql("CVVVkkkkkpFY.YA");
    });

    it("should encode to CVVVkkkkkpFY.YA", (): void => {
      let usNat = decodeLegacyDefault();

      usNat.setFieldValue(UsNatField.SHARING_NOTICE, 1);
      usNat.setFieldValue(UsNatField.SALE_OPT_OUT_NOTICE, 1);
      usNat.setFieldValue(UsNatField.SHARING_OPT_OUT_NOTICE, 1);
      usNat.setFieldValue(UsNatField.TARGETED_ADVERTISING_OPT_OUT_NOTICE, 1);
      usNat.setFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING_OPT_OUT_NOTICE, 1);
      usNat.setFieldValue(UsNatField.SENSITIVE_DATA_LIMIT_USE_NOTICE, 1);
      usNat.setFieldValue(UsNatField.SALE_OPT_OUT, 1);
      usNat.setFieldValue(UsNatField.SHARING_OPT_OUT, 1);
      usNat.setFieldValue(UsNatField.TARGETED_ADVERTISING_OPT_OUT, 1);
      usNat.setFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING, [2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2]);
      usNat.setFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS, [2, 1, 0]);
      usNat.setFieldValue(UsNatField.PERSONAL_DATA_CONSENTS, 1);
      usNat.setFieldValue(UsNatField.MSPA_COVERED_TRANSACTION, 1);
      usNat.setFieldValue(UsNatField.MSPA_OPT_OUT_OPTION_MODE, 1);
      usNat.setFieldValue(UsNatField.MSPA_SERVICE_PROVIDER_MODE, 2);
      usNat.setFieldValue(UsNatField.GPC, true);

      expect(reencode(usNat)).to.eql("CVVVkkkkkpFY.YA");
    });

    it("should encode without the GPC segment to CAAAAAAAAABA", (): void => {
      let usNat = decodeLegacyDefault();
      usNat.setFieldValue(UsNatField.GPC_SEGMENT_INCLUDED, false);
      expect(reencode(usNat)).to.eql("CAAAAAAAAABA");
    });

    it("should encode usnat v1 with v1 values", (): void => {
      let usNat = decodeLegacyDefault();
      usNat.setFieldValue(UsNatField.VERSION, 1);
      usNat.setFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      usNat.setFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS, [1, 1]);
      expect(reencode(usNat)).to.eql("BAAAVVVVUQA.QA");
    });

    it("should encode usnat v1 with v2 values", (): void => {
      let usNat = decodeLegacyDefault();
      usNat.setFieldValue(UsNatField.VERSION, 1);
      usNat.setFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      usNat.setFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS, [1, 1, 1]);
      expect(reencode(usNat)).to.eql("BAAAVVVVUQA.QA");
    });

    it("should encode usnat v2 with v1 values", (): void => {
      let usNat = decodeLegacyDefault();
      usNat.setFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      usNat.setFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS, [1, 1]);
      expect(reencode(usNat)).to.eql("CAAAVVVVAFBA.QA");
    });

    it("should encode usnat v2 with v2 values", (): void => {
      let usNat = decodeLegacyDefault();
      usNat.setFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      usNat.setFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS, [1, 1, 1]);
      expect(reencode(usNat)).to.eql("CAAAVVVVVVRA.QA");
    });

    it("should throw an error if invalid values are set", (): void => {
      let usNat = decodeLegacyDefault();

      expect(() => usNat.setFieldValue(UsNatField.SHARING_NOTICE, -1)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SALE_OPT_OUT_NOTICE, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SHARING_OPT_OUT_NOTICE, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.TARGETED_ADVERTISING_OPT_OUT_NOTICE, 4)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING_OPT_OUT_NOTICE, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SENSITIVE_DATA_LIMIT_USE_NOTICE, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SALE_OPT_OUT, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.SHARING_OPT_OUT, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.TARGETED_ADVERTISING_OPT_OUT, 3)).to.throw();
      expect(() =>
        usNat.setFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING, [0, 1, 2, 3, 0, 1, 2, 0, 0, 1, 2, 0])
      ).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS, [0, 3])).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.PERSONAL_DATA_CONSENTS, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_COVERED_TRANSACTION, 0)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_OPT_OUT_OPTION_MODE, 3)).to.throw();
      expect(() => usNat.setFieldValue(UsNatField.MSPA_SERVICE_PROVIDER_MODE, 3)).to.throw();
    });

    it("should not expose version 3 fields", (): void => {
      let usNat = decodeLegacyDefault();
      expect(usNat.hasField(UsNatField.MSPA_ID)).to.eql(false);
      expect(usNat.hasField(UsNatField.SUBSECTION_TYPE)).to.eql(false);
    });

    it("should decode CVVVkkkkkpFY.YA", (): void => {
      let usNat = new UsNat("CVVVkkkkkpFY.YA");

      expect(usNat.getFieldValue(UsNatField.VERSION)).to.eql(2);
      expect(usNat.getVersion()).to.eql(2);
      expect(usNat.getFieldValue(UsNatField.SHARING_NOTICE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.SALE_OPT_OUT_NOTICE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.SHARING_OPT_OUT_NOTICE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.TARGETED_ADVERTISING_OPT_OUT_NOTICE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING_OPT_OUT_NOTICE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.SENSITIVE_DATA_LIMIT_USE_NOTICE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.SALE_OPT_OUT)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.SHARING_OPT_OUT)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.TARGETED_ADVERTISING_OPT_OUT)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING)).to.eql([
        2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2,
      ]);
      expect(usNat.getFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS)).to.eql([2, 1, 0]);
      expect(usNat.getFieldValue(UsNatField.PERSONAL_DATA_CONSENTS)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.MSPA_COVERED_TRANSACTION)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.MSPA_OPT_OUT_OPTION_MODE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.MSPA_SERVICE_PROVIDER_MODE)).to.eql(2);
      expect(usNat.getFieldValue(UsNatField.GPC)).to.eql(true);
      expect(usNat.getFieldValue(UsNatField.GPC_SEGMENT_INCLUDED)).to.eql(true);
    });

    it("should decode CVVVkkkkkpFY without the GPC segment", (): void => {
      let usNat = new UsNat("CVVVkkkkkpFY");

      expect(usNat.getFieldValue(UsNatField.SHARING_NOTICE)).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.MSPA_SERVICE_PROVIDER_MODE)).to.eql(2);
      expect(usNat.getFieldValue(UsNatField.GPC_SEGMENT_INCLUDED)).to.eql(false);
    });

    it("should decode CVQqAAAACg", (): void => {
      let usNat = new UsNat("CVQqAAAACg");

      expect(usNat.toObj()).to.eql({
        Version: 2,
        SharingNotice: 1,
        SaleOptOutNotice: 1,
        SharingOptOutNotice: 1,
        TargetedAdvertisingOptOutNotice: 1,
        SensitiveDataProcessingOptOutNotice: 0,
        SensitiveDataLimitUseNotice: 0,
        SaleOptOut: 2,
        SharingOptOut: 2,
        TargetedAdvertisingOptOut: 2,
        SensitiveDataProcessing: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        KnownChildSensitiveDataConsents: [0, 0, 0],
        PersonalDataConsents: 2,
        MspaCoveredTransaction: 2,
        MspaOptOutOptionMode: 0,
        MspaServiceProviderMode: 0,
        GpcSegmentType: 1,
        Gpc: false,
      });
      expect(usNat.getFieldValue(UsNatField.GPC_SEGMENT_INCLUDED)).to.eql(false);
    });

    it("should throw Error on garbage", (): void => {
      expect(function () {
        new UsNat("z").getFieldValue(UsNatField.TARGETED_ADVERTISING_OPT_OUT_NOTICE);
      }).to.throw("Unable to decode UsNatCoreSegment 'z'");
    });

    it("should decode usnat v1", (): void => {
      let usNat = new UsNat("BAAAVVVVUQA.QA");

      expect(usNat.getFieldValue(UsNatField.VERSION)).to.eql(1);
      expect(usNat.getVersion()).to.eql(1);
      expect(usNat.getFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING)).to.eql([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
      expect(usNat.getFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS)).to.eql([1, 1]);
    });

    it("should decode usnat v2 with v1 values", (): void => {
      let usNat = new UsNat("CAAAVVVVAFBA.QA");

      expect(usNat.getFieldValue(UsNatField.VERSION)).to.eql(2);
      expect(usNat.getFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING)).to.eql([
        1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0,
      ]);
      expect(usNat.getFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS)).to.eql([1, 1, 0]);
    });

    it("should decode usnat v2 with v2 values", (): void => {
      let usNat = new UsNat("CAAAVVVVVVRA.QA");

      expect(usNat.getFieldValue(UsNatField.VERSION)).to.eql(2);
      expect(usNat.getFieldValue(UsNatField.SENSITIVE_DATA_PROCESSING)).to.eql([
        1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
      ]);
      expect(usNat.getFieldValue(UsNatField.KNOWN_CHILD_SENSITIVE_DATA_CONSENTS)).to.eql([1, 1, 1]);
    });
  });
});
