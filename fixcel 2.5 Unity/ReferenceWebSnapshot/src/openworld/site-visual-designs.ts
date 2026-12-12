// Authored from Nang-cap-hinh-anh-map-Rung-Khoi-Nguyen.docx, table 6 and design cards.
// These radii describe scenery only; gameplay, audio and collision radii are separate.
export interface SiteVisualDesign {visualRadius:number;heroRadius:number;fadeRadius:number;visualTier:'S'|'A'|'B';palette:readonly string[]}
export const SITE_VISUAL_DESIGNS:Readonly<Record<string,SiteVisualDesign>>={
  "L01": {
    "visualRadius": 14,
    "heroRadius": 40,
    "fadeRadius": 64,
    "visualTier": "S",
    "palette": [
      "#EACB82",
      "#7FE7E0",
      "#9FB89B",
      "#F4EFD9"
    ]
  },
  "L02": {
    "visualRadius": 6,
    "heroRadius": 18,
    "fadeRadius": 28,
    "visualTier": "B",
    "palette": [
      "#5B4630",
      "#8CBF7A",
      "#7FE7E0",
      "#E8DFC4"
    ]
  },
  "L03": {
    "visualRadius": 42,
    "heroRadius": 76,
    "fadeRadius": 104,
    "visualTier": "A",
    "palette": [
      "#A8644A",
      "#D8B574",
      "#6B8F5E",
      "#7FB3D9"
    ]
  },
  "L04": {
    "visualRadius": 30,
    "heroRadius": 70,
    "fadeRadius": 100,
    "visualTier": "A",
    "palette": [
      "#C9D98A",
      "#8FC36B",
      "#E8C46A",
      "#7FE7E0"
    ]
  },
  "L05": {
    "visualRadius": 22,
    "heroRadius": 70,
    "fadeRadius": 100,
    "visualTier": "A",
    "palette": [
      "#2F6FB8",
      "#6FC3FF",
      "#BFE9FF",
      "#F4EFD9",
      "#E86FA0"
    ]
  },
  "L06": {
    "visualRadius": 16,
    "heroRadius": 38,
    "fadeRadius": 58,
    "visualTier": "S",
    "palette": [
      "#5E7F78",
      "#8CA89C",
      "#79E8DD",
      "#2E4B44"
    ]
  },
  "L07": {
    "visualRadius": 12,
    "heroRadius": 34,
    "fadeRadius": 52,
    "visualTier": "S",
    "palette": [
      "#6E7280",
      "#9FF3EC",
      "#C9B58A",
      "#496A52"
    ]
  },
  "L08": {
    "visualRadius": 40,
    "heroRadius": 64,
    "fadeRadius": 90,
    "visualTier": "S",
    "palette": [
      "#1F4D5B",
      "#9FF3EC",
      "#E9F4FF",
      "#3B6B63"
    ]
  },
  "L09": {
    "visualRadius": 12,
    "heroRadius": 28,
    "fadeRadius": 44,
    "visualTier": "B",
    "palette": [
      "#7C8B7F",
      "#A9C4B0",
      "#5E7C58"
    ]
  },
  "L10": {
    "visualRadius": 22,
    "heroRadius": 44,
    "fadeRadius": 64,
    "visualTier": "A",
    "palette": [
      "#4A3B34",
      "#A89B83",
      "#C65C3C"
    ]
  },
  "L11": {
    "visualRadius": 18,
    "heroRadius": 44,
    "fadeRadius": 70,
    "visualTier": "S",
    "palette": [
      "#BFE9FF",
      "#E9F4FF",
      "#3C5E5A",
      "#F4EFD9"
    ]
  },
  "L12": {
    "visualRadius": 70,
    "heroRadius": 110,
    "fadeRadius": 150,
    "visualTier": "A",
    "palette": [
      "#8D8678",
      "#E9F4FF",
      "#5C6A64"
    ]
  },
  "L12b": {
    "visualRadius": 8,
    "heroRadius": 24,
    "fadeRadius": 36,
    "visualTier": "S",
    "palette": [
      "#6FE3F0",
      "#B7F3FF",
      "#2B4A6B",
      "#E8DFC4"
    ]
  },
  "L13": {
    "visualRadius": 90,
    "heroRadius": 115,
    "fadeRadius": 145,
    "visualTier": "A",
    "palette": [
      "#3A2E4A",
      "#7A5C9C",
      "#9FD07A",
      "#1C1822"
    ]
  },
  "L13b": {
    "visualRadius": 18,
    "heroRadius": 42,
    "fadeRadius": 62,
    "visualTier": "S",
    "palette": [
      "#47316A",
      "#B6E37E",
      "#D9C58A"
    ]
  },
  "L14": {
    "visualRadius": 28,
    "heroRadius": 50,
    "fadeRadius": 72,
    "visualTier": "A",
    "palette": [
      "#8A8161",
      "#C8BE9C",
      "#5F6F52"
    ]
  },
  "L15": {
    "visualRadius": 55,
    "heroRadius": 90,
    "fadeRadius": 125,
    "visualTier": "S",
    "palette": [
      "#6D4B2F",
      "#9FF3B0",
      "#D9FFB0",
      "#2E5B3A"
    ]
  },
  "L16N": {
    "visualRadius": 12,
    "heroRadius": 30,
    "fadeRadius": 48,
    "visualTier": "B",
    "palette": [
      "#7B589D",
      "#C9B5E8",
      "#5C4A6B"
    ]
  },
  "L16E": {
    "visualRadius": 12,
    "heroRadius": 30,
    "fadeRadius": 48,
    "visualTier": "B",
    "palette": [
      "#7B589D",
      "#C9B5E8",
      "#5C4A6B"
    ]
  },
  "L16S": {
    "visualRadius": 12,
    "heroRadius": 30,
    "fadeRadius": 48,
    "visualTier": "B",
    "palette": [
      "#7B589D",
      "#C9B5E8",
      "#5C4A6B"
    ]
  },
  "L16W": {
    "visualRadius": 12,
    "heroRadius": 30,
    "fadeRadius": 48,
    "visualTier": "B",
    "palette": [
      "#7B589D",
      "#C9B5E8",
      "#5C4A6B"
    ]
  },
  "L17": {
    "visualRadius": 20,
    "heroRadius": 42,
    "fadeRadius": 62,
    "visualTier": "S",
    "palette": [
      "#7A5C3A",
      "#CA9E54",
      "#79A79F",
      "#9D96B5"
    ]
  },
  "L18": {
    "visualRadius": 12,
    "heroRadius": 30,
    "fadeRadius": 46,
    "visualTier": "S",
    "palette": [
      "#5B7C75",
      "#9FF3EC",
      "#C9D9C2"
    ]
  },
  "L19": {
    "visualRadius": 24,
    "heroRadius": 50,
    "fadeRadius": 74,
    "visualTier": "S",
    "palette": [
      "#3E4F44",
      "#C9D9C2",
      "#9FF3B0",
      "#8A6B4E"
    ]
  },
  "L20": {
    "visualRadius": 28,
    "heroRadius": 58,
    "fadeRadius": 84,
    "visualTier": "S",
    "palette": [
      "#3B3D55",
      "#6FC3FF",
      "#BFE9FF",
      "#4F6B52"
    ]
  },
  "L21": {
    "visualRadius": 18,
    "heroRadius": 48,
    "fadeRadius": 72,
    "visualTier": "S",
    "palette": [
      "#BFD3EC",
      "#E9F4FF",
      "#6C7FA8",
      "#2A3350"
    ]
  }
};
