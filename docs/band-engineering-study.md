# Audaxity band engineering packaging study

Inputs reviewed: original attached product brief and ai-wearable repository commit `23e81f84af250e5d918468f42c300ff1693dd24f`. The repository has software and architecture notes, but no frozen hardware BOM, firmware, schematic, PCB or enclosure CAD.

The original brief specifies ESP32-S3 development electronics, INMP441, rechargeable 3.7 V LiPo, charging/protection, a physical recording control, visible LED, optional microSD, enclosure and strap. These requirements are retained.

The viewer selects a compact **Seeed XIAO ESP32S3** as the development board. Its actual manufacturer STEP geometry is converted to GLB; see `public/brand/models/README.md`. This is a board selection for this packaging study, not a repository-defined SKU. It already includes USB charging and regulation; a duplicate charger module is not added. A protected cell/protection stage is still required.

The INMP441 package follows TDK's 4.72 × 3.76 × 1 mm reference and bottom acoustic port. A vertical carrier and gasket align it with a shell opening. Optional storage includes both a shaped microSD card and a socket. The LiPo envelope (33 × 22 × 5 mm), protection-board representation, carrier routing, button and LED packages are illustrative integration geometry. Capacity/runtime are not specified. The XIAO's external antenna connection and a proposed flex antenna are shown.

The 54 × 32 × 18 mm housing target has separate hollow walls, a roof, lower cradle, gasket seat, fastener bosses and an actual USB opening. The silicone strap has through-holes and a buckle. All positions are in centimetres and are centralized in `band-spec.ts`. Nine named groups separate smoothly, with leaders and labels following their transforms. Explosion is reversible and continuously adjustable; reduced motion settles immediately.

Suggested interfaces are I²S for BCLK/WS/DATA, 3.3 V SPI for microSD, GPIO/pull-up for record and GPIO/resistor for LED. No GPIO assignments or routed electrical design are claimed. RF keep-out, acoustics, antenna tuning, thermal/battery safety, battery swelling allowance, waterproofing, skin-contact materials, fasteners and tolerances still require engineering and physical validation. The INMP441 lifecycle should be reviewed before production.

Sources:
- https://github.com/Audaxity-Technologies/ai-wearable/tree/23e81f84af250e5d918468f42c300ff1693dd24f
- https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/
- https://invensense.tdk.com/wp-content/uploads/2015/02/INMP441.pdf

The viewer is a source-informed engineering packaging study, not manufacturing-ready CAD or a tested device.
