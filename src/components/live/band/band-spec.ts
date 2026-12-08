/** Dimensions in centimetres. This is a packaging study, not fabrication CAD. */
export type PartKey =
  | "lid"
  | "controller"
  | "microphone"
  | "storage"
  | "battery"
  | "power"
  | "controls"
  | "base"
  | "strap";
export type BandPart = {
  key: PartKey;
  label: string;
  shortLabel: string;
  role: string;
  detail: string;
  status: "specified" | "integration" | "design";
  source: string;
  position: [number, number, number];
  explode: [number, number, number];
};
export const HARDWARE_SOURCE =
  "https://github.com/Audaxity-Technologies/ai-wearable";
export const BAND_PARTS: BandPart[] = [
  {
    key: "lid",
    label: "Acoustic top shell",
    shortLabel: "Top shell",
    role: "A shaped cover with a deliberate acoustic opening.",
    detail:
      "A proposed 54 × 32 × 18 mm enclosure envelope. The open shell shows its wall, gasket seat, fastener bosses and microphone channel. Dimensions are a packaging target, not a measured prototype.",
    status: "design",
    source: HARDWARE_SOURCE,
    position: [0, 0.65, 0],
    explode: [0, 2.7, 0],
  },
  {
    key: "controller",
    label: "ESP32-S3 development board",
    shortLabel: "ESP32-S3",
    role: "Capture, buffer and transfer the audio.",
    detail:
      "The brief specifies an ESP32-S3 development board. This layout selects the compact Seeed XIAO ESP32S3 (21 × 17.8 mm), showing its shield, USB-C connector, castellated pads and antenna connection. The board variant and carrier layout remain integration choices.",
    status: "integration",
    source: "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/",
    position: [-1.2, 0.15, -0.22],
    explode: [-0.45, 1.05, 0],
  },
  {
    key: "microphone",
    label: "INMP441 I²S MEMS microphone",
    shortLabel: "INMP441 mic",
    role: "Turn speech into digital audio.",
    detail:
      "The original brief names the INMP441. The 4.72 × 3.76 × 1 mm bottom-port package sits on an upright acoustic carrier, with its port facing a proposed opening through the board and shell. The channel and seal need acoustic testing. Its lifecycle suitability must be reviewed before production.",
    status: "specified",
    source: "https://invensense.tdk.com/wp-content/uploads/2015/02/INMP441.pdf",
    position: [1.05, 0.19, 1.12],
    explode: [1.65, 1.4, 0.65],
  },
  {
    key: "storage",
    label: "Optional microSD storage",
    shortLabel: "microSD",
    role: "Explore record-first, sync-later capture.",
    detail:
      "The brief includes optional microSD. A removable card and metal socket are shown at reference scale (card: 15 × 11 × 1 mm). The socket SKU and storage firmware are not finalized. This optional layer uses SPI in the proposed pin allocation.",
    status: "specified",
    source: HARDWARE_SOURCE,
    position: [1.25, 0.13, -0.24],
    explode: [1.25, 0.35, -0.5],
  },
  {
    key: "battery",
    label: "3.7 V LiPo pouch cell",
    shortLabel: "LiPo battery",
    role: "Supply energy between charges.",
    detail:
      "A rechargeable 3.7 V LiPo is specified. The silver pouch, insulated tabs and two-wire connection use a 33 × 22 × 5 mm fit envelope; no battery SKU, capacity, runtime or swelling allowance has been validated.",
    status: "specified",
    source: HARDWARE_SOURCE,
    position: [0, -0.47, 0],
    explode: [0, -0.1, 2.65],
  },
  {
    key: "power",
    label: "Power and protection",
    shortLabel: "Power & protection",
    role: "Charge the cell and protect the power path.",
    detail:
      "The selected XIAO board provides USB charging and regulated logic power. Cell protection and a disconnect remain required integration work. The small protection board, switching devices, battery connector and wiring illustrate that requirement; they are not a frozen schematic or extra charger module.",
    status: "integration",
    source: "https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/",
    position: [-1.65, -0.23, 0.66],
    explode: [-1.25, -0.15, 1.3],
  },
  {
    key: "controls",
    label: "Record button and visible LED",
    shortLabel: "Button & LED",
    role: "Make capture intentional and visible.",
    detail:
      "A physical recording/mute control and a visible indicator are specified in the brief. A side actuator, tactile switch, LED and light pipe are shown. Their electrical behaviour, including any hardware privacy interlock, still needs engineering.",
    status: "specified",
    source: HARDWARE_SOURCE,
    position: [1.92, 0.17, 0.7],
    explode: [1.35, -0.15, 1.2],
  },
  {
    key: "base",
    label: "Carrier PCB and lower cradle",
    shortLabel: "PCB & cradle",
    role: "Locate and connect the assembly.",
    detail:
      "A proposed custom carrier holds the development board, microphone and optional storage over the battery. It includes mounting holes, example copper routes and connector lands. Routing, RF clearance, thermal behaviour and assembly tolerance require an electrical and mechanical design pass.",
    status: "design",
    source: HARDWARE_SOURCE,
    position: [0, -0.08, 0],
    explode: [0, -1.15, 0],
  },
  {
    key: "strap",
    label: "Adjustable silicone strap",
    shortLabel: "Wrist strap",
    role: "Keep the capture device comfortable to wear.",
    detail:
      "A proposed 20 mm strap curves into the enclosure shoulders. Actual adjustment holes, a keeper and a buckle describe a wearable assembly. Fit, fastening strength, material and skin-contact suitability remain to be tested.",
    status: "design",
    source: HARDWARE_SOURCE,
    position: [0, 0, 0],
    explode: [0, -0.6, 0],
  },
];
