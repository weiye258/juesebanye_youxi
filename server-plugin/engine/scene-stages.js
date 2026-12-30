// 由 src/hudmap/stage.js 的 DEFAULT_SCENE_STAGES 同步生成的默认场景舞台配置（只读默认值，可在 homeMapConfig.sceneStages 覆盖）
module.exports = {
  "living": {
    "covers": [
      {
        "id": "sofa_main",
        "name": "沙发靠背",
        "kind": "sofa",
        "rect": [
          0.18,
          0.79,
          0.32,
          0.13
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下",
          "手部"
        ],
        "text": "沙发靠背挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "sofa_side",
        "name": "侧沙发靠背",
        "kind": "sofa",
        "rect": [
          0.055,
          0.26,
          0.125,
          0.44
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下",
          "手部"
        ],
        "text": "侧沙发靠背挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "chair",
        "name": "单人椅",
        "kind": "furniture",
        "rect": [
          0.65,
          0.13,
          0.13,
          0.17
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "单人椅挡住下半身，只露出上半身"
      },
      {
        "id": "coffee_table",
        "name": "茶几",
        "kind": "furniture",
        "rect": [
          0.3,
          0.46,
          0.21,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.6,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腿部"
        ],
        "text": "茶几和桌沿挡住腿部，只露出上半身"
      }
    ],
    "pair": {
      "rx": 0.34,
      "ry": 0.775,
      "cover": "sofa_main"
    },
    "observer": {
      "rx": 0.34,
      "ry": 0.925,
      "face": "up"
    },
    "spots": [
      {
        "id": "tv_side",
        "label": "电视旁",
        "rx": 0.78,
        "ry": 0.86,
        "zone": "open"
      },
      {
        "id": "center",
        "label": "茶几旁",
        "rx": 0.57,
        "ry": 0.69,
        "zone": "open"
      },
      {
        "id": "north",
        "label": "客厅上侧",
        "rx": 0.55,
        "ry": 0.32,
        "zone": "open"
      },
      {
        "id": "chair_back",
        "label": "单人椅后",
        "rx": 0.7,
        "ry": 0.115,
        "cover": "chair",
        "zone": "behind"
      },
      {
        "id": "side_sofa_back",
        "label": "侧沙发后",
        "rx": 0.195,
        "ry": 0.48,
        "cover": "sofa_side",
        "zone": "behind"
      },
      {
        "id": "south_east",
        "label": "客厅右下角",
        "rx": 0.82,
        "ry": 0.66,
        "zone": "open"
      }
    ]
  },
  "parents": {
    "covers": [
      {
        "id": "bed",
        "name": "床上的毛毯与床沿",
        "kind": "blanket",
        "rect": [
          0.06,
          0.24,
          0.34,
          0.36
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "胸部以下"
        ],
        "text": "床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住"
      },
      {
        "id": "wardrobe",
        "name": "衣柜门",
        "kind": "wardrobe",
        "rect": [
          0.74,
          0.16,
          0.16,
          0.42
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "衣柜门只留出半个身位，只看到半个身子"
      },
      {
        "id": "nightstand",
        "name": "床头柜",
        "kind": "furniture",
        "rect": [
          0.05,
          0.68,
          0.12,
          0.16
        ],
        "level": "partial",
        "visClarity": 0.6,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "腿部"
        ],
        "text": "床头柜挡住腿部，只露出上半身"
      }
    ],
    "pair": {
      "rx": 0.23,
      "ry": 0.45,
      "cover": "bed"
    },
    "observer": {
      "rx": 0.55,
      "ry": 0.64,
      "face": "left"
    },
    "spots": [
      {
        "id": "aisle",
        "label": "床边过道",
        "rx": 0.55,
        "ry": 0.4,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "卧室门口",
        "rx": 0.66,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "bed_foot",
        "label": "床尾",
        "rx": 0.23,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "window_side",
        "label": "窗边",
        "rx": 0.6,
        "ry": 0.22,
        "zone": "open"
      },
      {
        "id": "wardrobe_back",
        "label": "衣柜后",
        "rx": 0.82,
        "ry": 0.66,
        "cover": "wardrobe",
        "zone": "behind"
      }
    ]
  },
  "mine": {
    "covers": [
      {
        "id": "bed",
        "name": "床上的毛毯与床沿",
        "kind": "blanket",
        "rect": [
          0.06,
          0.26,
          0.3,
          0.34
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "胸部以下"
        ],
        "text": "床上的毛毯盖到胸口，只露出头和肩，身体以下被毛毯和床沿挡住"
      },
      {
        "id": "desk",
        "name": "书桌",
        "kind": "furniture",
        "rect": [
          0.68,
          0.18,
          0.22,
          0.16
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "桌下",
          "腿部"
        ],
        "text": "书桌挡住桌下的腿和身体，只露出上半身"
      },
      {
        "id": "wardrobe",
        "name": "衣柜门",
        "kind": "wardrobe",
        "rect": [
          0.74,
          0.52,
          0.14,
          0.24
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "衣柜门只留出半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.21,
      "ry": 0.46,
      "cover": "bed"
    },
    "observer": {
      "rx": 0.52,
      "ry": 0.68,
      "face": "left"
    },
    "spots": [
      {
        "id": "center",
        "label": "房间中央",
        "rx": 0.52,
        "ry": 0.48,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "卧室门口",
        "rx": 0.6,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "bed_foot",
        "label": "床尾",
        "rx": 0.24,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "desk_side",
        "label": "书桌旁",
        "rx": 0.62,
        "ry": 0.28,
        "zone": "open"
      },
      {
        "id": "wardrobe_back",
        "label": "衣柜旁",
        "rx": 0.84,
        "ry": 0.86,
        "cover": "wardrobe",
        "zone": "behind"
      }
    ]
  },
  "kitchen": {
    "covers": [
      {
        "id": "counter_top",
        "name": "灶台台面",
        "kind": "furniture",
        "rect": [
          0.06,
          0.14,
          0.72,
          0.12
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "灶台台面挡住腰部以下，只露出头和肩"
      },
      {
        "id": "counter_left",
        "name": "灶台台面",
        "kind": "furniture",
        "rect": [
          0.06,
          0.26,
          0.1,
          0.48
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "灶台台面挡住腰部以下，只露出头和肩"
      },
      {
        "id": "fridge",
        "name": "冰箱",
        "kind": "wardrobe",
        "rect": [
          0.64,
          0.2,
          0.14,
          0.26
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "冰箱挡住半个身子，只露出头和肩膀"
      },
      {
        "id": "island",
        "name": "中岛台面",
        "kind": "furniture",
        "rect": [
          0.32,
          0.36,
          0.24,
          0.16
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "中岛台面挡住腰部以下，只露出头和肩"
      }
    ],
    "pair": {
      "rx": 0.44,
      "ry": 0.335,
      "cover": "island"
    },
    "observer": {
      "rx": 0.44,
      "ry": 0.64,
      "face": "up"
    },
    "spots": [
      {
        "id": "door_side",
        "label": "厨房门口",
        "rx": 0.26,
        "ry": 0.68,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "右侧过道",
        "rx": 0.62,
        "ry": 0.72,
        "zone": "open"
      },
      {
        "id": "fridge_side",
        "label": "冰箱旁",
        "rx": 0.84,
        "ry": 0.62,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "水槽旁",
        "rx": 0.26,
        "ry": 0.42,
        "zone": "open"
      },
      {
        "id": "south",
        "label": "操作台前",
        "rx": 0.54,
        "ry": 0.82,
        "zone": "open"
      }
    ]
  },
  "dining": {
    "covers": [
      {
        "id": "table",
        "name": "餐桌",
        "kind": "furniture",
        "rect": [
          0.24,
          0.38,
          0.36,
          0.3
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "桌下",
          "腿部"
        ],
        "text": "餐桌挡住桌下的腿和身体，只露出上半身"
      },
      {
        "id": "sideboard",
        "name": "餐边柜",
        "kind": "wardrobe",
        "rect": [
          0.78,
          0.22,
          0.16,
          0.4
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "餐边柜挡住半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.42,
      "ry": 0.47,
      "cover": "table"
    },
    "observer": {
      "rx": 0.42,
      "ry": 0.84,
      "face": "up"
    },
    "spots": [
      {
        "id": "left_floor",
        "label": "餐厅左侧",
        "rx": 0.26,
        "ry": 0.82,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "餐厅右侧",
        "rx": 0.58,
        "ry": 0.82,
        "zone": "open"
      },
      {
        "id": "sideboard_side",
        "label": "餐边柜旁",
        "rx": 0.86,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "north",
        "label": "餐厅上侧",
        "rx": 0.54,
        "ry": 0.24,
        "zone": "open"
      },
      {
        "id": "west",
        "label": "餐桌左侧",
        "rx": 0.18,
        "ry": 0.52,
        "zone": "open"
      }
    ]
  },
  "study": {
    "covers": [
      {
        "id": "desk_upper",
        "name": "书桌",
        "kind": "furniture",
        "rect": [
          0.06,
          0.12,
          0.5,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "桌下",
          "腿部"
        ],
        "text": "书桌挡住桌下的腿和身体，只露出上半身"
      },
      {
        "id": "bookshelf",
        "name": "书架",
        "kind": "wardrobe",
        "rect": [
          0.78,
          0.2,
          0.14,
          0.36
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "书架挡住半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.31,
      "ry": 0.22,
      "cover": "desk_upper"
    },
    "observer": {
      "rx": 0.48,
      "ry": 0.5,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "书房中央",
        "rx": 0.52,
        "ry": 0.48,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "书房门口",
        "rx": 0.58,
        "ry": 0.76,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "窗边",
        "rx": 0.22,
        "ry": 0.7,
        "zone": "open"
      },
      {
        "id": "table_side",
        "label": "茶几旁",
        "rx": 0.36,
        "ry": 0.68,
        "zone": "open"
      },
      {
        "id": "shelf_back",
        "label": "书架后",
        "rx": 0.88,
        "ry": 0.74,
        "cover": "bookshelf",
        "zone": "behind"
      }
    ]
  },
  "bath": {
    "covers": [
      {
        "id": "shower_glass",
        "name": "磨砂玻璃",
        "kind": "glass",
        "rect": [
          0.62,
          0.14,
          0.28,
          0.52
        ],
        "level": "blurred",
        "visClarity": 0.25,
        "partsVisible": [
          "轮廓",
          "姿态"
        ],
        "partsHidden": [
          "五官",
          "表情",
          "细节"
        ],
        "text": "隔着磨砂玻璃只能看到模糊的轮廓和移动的色块，看不清脸和具体动作"
      },
      {
        "id": "bathtub",
        "name": "浴缸边沿",
        "kind": "furniture",
        "rect": [
          0.06,
          0.44,
          0.38,
          0.28
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "浴缸边沿挡住腰部以下，只露出头和肩膀"
      }
    ],
    "pair": {
      "rx": 0.76,
      "ry": 0.4,
      "cover": "shower_glass"
    },
    "observer": {
      "rx": 0.48,
      "ry": 0.58,
      "face": "right"
    },
    "spots": [
      {
        "id": "sink_side",
        "label": "洗手台旁",
        "rx": 0.3,
        "ry": 0.4,
        "zone": "open"
      },
      {
        "id": "center",
        "label": "浴室中央",
        "rx": 0.5,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "浴室门口",
        "rx": 0.3,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "tub_side",
        "label": "浴缸旁",
        "rx": 0.44,
        "ry": 0.66,
        "zone": "open"
      },
      {
        "id": "shower_front",
        "label": "淋浴房前",
        "rx": 0.6,
        "ry": 0.8,
        "zone": "open"
      }
    ]
  },
  "toilet": {
    "covers": [
      {
        "id": "partition",
        "name": "隔断柜",
        "kind": "furniture",
        "rect": [
          0.66,
          0.58,
          0.24,
          0.16
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "隔断柜挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "sink",
        "name": "洗手台",
        "kind": "furniture",
        "rect": [
          0.7,
          0.26,
          0.2,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "洗手台挡住腰部以下，只露出头和肩"
      }
    ],
    "pair": {
      "rx": 0.78,
      "ry": 0.565,
      "cover": "partition"
    },
    "observer": {
      "rx": 0.78,
      "ry": 0.82,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "客卫中央",
        "rx": 0.34,
        "ry": 0.62,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "客卫门口",
        "rx": 0.34,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "toilet_side",
        "label": "马桶旁",
        "rx": 0.32,
        "ry": 0.44,
        "zone": "open"
      },
      {
        "id": "left_corner",
        "label": "角落",
        "rx": 0.22,
        "ry": 0.72,
        "zone": "open"
      },
      {
        "id": "sink_side",
        "label": "洗手台旁",
        "rx": 0.52,
        "ry": 0.36,
        "zone": "open"
      }
    ]
  },
  "entry": {
    "covers": [
      {
        "id": "shoe_cabinet",
        "name": "鞋柜",
        "kind": "furniture",
        "rect": [
          0.06,
          0.16,
          0.48,
          0.13
        ],
        "level": "partial",
        "visClarity": 0.55,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "鞋柜挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "bench",
        "name": "换鞋凳",
        "kind": "furniture",
        "rect": [
          0.68,
          0.4,
          0.22,
          0.22
        ],
        "level": "partial",
        "visClarity": 0.6,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "腿部"
        ],
        "text": "换鞋凳挡住腿部，只露出上半身"
      }
    ],
    "pair": {
      "rx": 0.3,
      "ry": 0.225,
      "cover": "shoe_cabinet"
    },
    "observer": {
      "rx": 0.3,
      "ry": 0.42,
      "face": "up"
    },
    "spots": [
      {
        "id": "hall_side",
        "label": "玄关过道",
        "rx": 0.56,
        "ry": 0.64,
        "zone": "open"
      },
      {
        "id": "mat",
        "label": "地垫旁",
        "rx": 0.38,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "bench_side",
        "label": "换鞋凳旁",
        "rx": 0.8,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "center",
        "label": "玄关中央",
        "rx": 0.56,
        "ry": 0.4,
        "zone": "open"
      },
      {
        "id": "north_east",
        "label": "门口右侧",
        "rx": 0.78,
        "ry": 0.28,
        "zone": "open"
      }
    ]
  },
  "balcony": {
    "covers": [
      {
        "id": "cabinet",
        "name": "阳台柜",
        "kind": "furniture",
        "rect": [
          0.14,
          0.14,
          0.22,
          0.18
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "阳台柜挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "planter",
        "name": "花箱",
        "kind": "furniture",
        "rect": [
          0.56,
          0.14,
          0.22,
          0.18
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "花箱挡住下半身，只露出头和肩膀"
      }
    ],
    "pair": {
      "rx": 0.25,
      "ry": 0.23,
      "cover": "cabinet"
    },
    "observer": {
      "rx": 0.25,
      "ry": 0.54,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "阳台中央",
        "rx": 0.5,
        "ry": 0.58,
        "zone": "open"
      },
      {
        "id": "rail_side",
        "label": "栏杆边",
        "rx": 0.4,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "阳台右侧",
        "rx": 0.8,
        "ry": 0.64,
        "zone": "open"
      },
      {
        "id": "planter_side",
        "label": "花箱旁",
        "rx": 0.62,
        "ry": 0.42,
        "zone": "open"
      },
      {
        "id": "corner",
        "label": "角落",
        "rx": 0.86,
        "ry": 0.85,
        "zone": "open"
      }
    ]
  },
  "cloak": {
    "covers": [
      {
        "id": "wardrobe_top",
        "name": "衣柜门",
        "kind": "wardrobe",
        "rect": [
          0.06,
          0.12,
          0.88,
          0.18
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "衣柜门只留出半个身位，只看到半个身子"
      },
      {
        "id": "wardrobe_side",
        "name": "衣柜门",
        "kind": "wardrobe",
        "rect": [
          0.06,
          0.38,
          0.16,
          0.48
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "衣柜门只留出半个身位，只看到半个身子"
      },
      {
        "id": "dress_glass",
        "name": "试衣镜",
        "kind": "glass",
        "rect": [
          0.74,
          0.42,
          0.16,
          0.36
        ],
        "level": "blurred",
        "visClarity": 0.25,
        "partsVisible": [
          "轮廓",
          "姿态"
        ],
        "partsHidden": [
          "五官",
          "表情",
          "细节"
        ],
        "text": "试衣镜映出模糊的轮廓，看不清细节"
      }
    ],
    "pair": {
      "rx": 0.5,
      "ry": 0.215,
      "cover": "wardrobe_top"
    },
    "observer": {
      "rx": 0.5,
      "ry": 0.58,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "衣帽间中央",
        "rx": 0.45,
        "ry": 0.62,
        "zone": "open"
      },
      {
        "id": "door_side",
        "label": "衣帽间门口",
        "rx": 0.5,
        "ry": 0.86,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "镜子旁",
        "rx": 0.62,
        "ry": 0.48,
        "zone": "open"
      },
      {
        "id": "left_back",
        "label": "衣架间",
        "rx": 0.28,
        "ry": 0.72,
        "zone": "open"
      },
      {
        "id": "south_east",
        "label": "右下角",
        "rx": 0.66,
        "ry": 0.8,
        "zone": "open"
      }
    ]
  },
  "storage": {
    "covers": [
      {
        "id": "shelf_top",
        "name": "货架",
        "kind": "furniture",
        "rect": [
          0.06,
          0.14,
          0.88,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "货架挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "shelf_mid",
        "name": "货架",
        "kind": "furniture",
        "rect": [
          0.06,
          0.36,
          0.88,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "货架挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "boxes",
        "name": "纸箱堆",
        "kind": "furniture",
        "rect": [
          0.72,
          0.5,
          0.2,
          0.36
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "纸箱堆挡住下半身，只露出头和肩"
      }
    ],
    "pair": {
      "rx": 0.4,
      "ry": 0.21,
      "cover": "shelf_top"
    },
    "observer": {
      "rx": 0.4,
      "ry": 0.74,
      "face": "up"
    },
    "spots": [
      {
        "id": "left_floor",
        "label": "储物间左侧",
        "rx": 0.3,
        "ry": 0.76,
        "zone": "open"
      },
      {
        "id": "center",
        "label": "储物间中央",
        "rx": 0.55,
        "ry": 0.76,
        "zone": "open"
      },
      {
        "id": "mid_floor",
        "label": "货架间",
        "rx": 0.3,
        "ry": 0.54,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "纸箱旁",
        "rx": 0.62,
        "ry": 0.58,
        "zone": "open"
      },
      {
        "id": "corner",
        "label": "角落",
        "rx": 0.86,
        "ry": 0.82,
        "zone": "open"
      }
    ]
  },
  "laundry": {
    "covers": [
      {
        "id": "washer",
        "name": "洗衣机",
        "kind": "furniture",
        "rect": [
          0.08,
          0.24,
          0.22,
          0.3
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "洗衣机挡住下半身，只露出头和肩"
      },
      {
        "id": "rack",
        "name": "晾衣架",
        "kind": "furniture",
        "rect": [
          0.1,
          0.64,
          0.8,
          0.08
        ],
        "level": "partial",
        "visClarity": 0.35,
        "partsVisible": [
          "头部"
        ],
        "partsHidden": [
          "头部以下"
        ],
        "text": "晾衣架和衣物挡住头部以下，只露出头"
      }
    ],
    "pair": {
      "rx": 0.5,
      "ry": 0.61,
      "cover": "rack"
    },
    "observer": {
      "rx": 0.5,
      "ry": 0.83,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "洗衣房中央",
        "rx": 0.5,
        "ry": 0.46,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "水盆旁",
        "rx": 0.3,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "洗衣机旁",
        "rx": 0.7,
        "ry": 0.84,
        "zone": "open"
      },
      {
        "id": "right_mid",
        "label": "烘干机旁",
        "rx": 0.86,
        "ry": 0.56,
        "zone": "open"
      },
      {
        "id": "washer_side",
        "label": "左侧过道",
        "rx": 0.25,
        "ry": 0.58,
        "zone": "open"
      }
    ]
  },
  "den": {
    "covers": [
      {
        "id": "sofa_den",
        "name": "影音沙发",
        "kind": "sofa",
        "rect": [
          0.2,
          0.42,
          0.4,
          0.14
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "肩膀"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "影音沙发靠背挡住腰部以下，只露出头和肩膀"
      },
      {
        "id": "equipment",
        "name": "影音设备柜",
        "kind": "wardrobe",
        "rect": [
          0.68,
          0.36,
          0.22,
          0.36
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "影音设备柜挡住半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.3,
      "ry": 0.41,
      "cover": "sofa_den"
    },
    "observer": {
      "rx": 0.3,
      "ry": 0.66,
      "face": "up"
    },
    "spots": [
      {
        "id": "center",
        "label": "影音室中央",
        "rx": 0.51,
        "ry": 0.68,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "左侧地面",
        "rx": 0.22,
        "ry": 0.78,
        "zone": "open"
      },
      {
        "id": "right_floor",
        "label": "地毯边",
        "rx": 0.58,
        "ry": 0.8,
        "zone": "open"
      },
      {
        "id": "sofa_mid",
        "label": "沙发旁",
        "rx": 0.55,
        "ry": 0.52,
        "zone": "open"
      },
      {
        "id": "screen_side",
        "label": "幕布旁",
        "rx": 0.6,
        "ry": 0.26,
        "zone": "open"
      }
    ]
  },
  "garage": {
    "covers": [
      {
        "id": "car",
        "name": "车体",
        "kind": "furniture",
        "rect": [
          0.1,
          0.4,
          0.58,
          0.44
        ],
        "level": "partial",
        "visClarity": 0.5,
        "partsVisible": [
          "头部",
          "上半身"
        ],
        "partsHidden": [
          "腰部以下"
        ],
        "text": "车体挡住车门旁的人下半身"
      },
      {
        "id": "tool_shelf",
        "name": "工具架",
        "kind": "wardrobe",
        "rect": [
          0.76,
          0.18,
          0.16,
          0.48
        ],
        "level": "partial",
        "visClarity": 0.45,
        "partsVisible": [
          "半身"
        ],
        "partsHidden": [
          "另一半身体"
        ],
        "text": "工具架挡住半个身位，只看到半个身子"
      }
    ],
    "pair": {
      "rx": 0.39,
      "ry": 0.385,
      "cover": "car"
    },
    "observer": {
      "rx": 0.39,
      "ry": 0.88,
      "face": "up"
    },
    "spots": [
      {
        "id": "tool_side",
        "label": "工具架旁",
        "rx": 0.78,
        "ry": 0.74,
        "zone": "open"
      },
      {
        "id": "left_floor",
        "label": "车库左侧",
        "rx": 0.2,
        "ry": 0.88,
        "zone": "open"
      },
      {
        "id": "right_mid",
        "label": "车头旁",
        "rx": 0.66,
        "ry": 0.7,
        "zone": "open"
      },
      {
        "id": "north",
        "label": "车库后侧",
        "rx": 0.3,
        "ry": 0.3,
        "zone": "open"
      },
      {
        "id": "south_east",
        "label": "卷帘门侧",
        "rx": 0.78,
        "ry": 0.88,
        "zone": "open"
      }
    ]
  },
  "hall": {
    "covers": [],
    "pair": null,
    "observer": null,
    "spots": [
      {
        "id": "hall_left",
        "label": "走廊左段",
        "rx": 0.26,
        "ry": 0.75,
        "zone": "open"
      },
      {
        "id": "hall_mid",
        "label": "走廊中段",
        "rx": 0.44,
        "ry": 0.75,
        "zone": "open"
      },
      {
        "id": "hall_right",
        "label": "走廊右段",
        "rx": 0.62,
        "ry": 0.75,
        "zone": "open"
      },
      {
        "id": "hall_far",
        "label": "走廊尽头",
        "rx": 0.8,
        "ry": 0.75,
        "zone": "open"
      },
      {
        "id": "hall_west",
        "label": "走廊拐角",
        "rx": 0.12,
        "ry": 0.75,
        "zone": "open"
      }
    ]
  }
};
