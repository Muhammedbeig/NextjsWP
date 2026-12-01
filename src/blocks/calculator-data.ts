// Auto-extracted from the verified Starbucks Menu USA pages in the database.
// Base drinks reflect standard Grande (16 fl oz) nutrition panels; foods reflect their named serving.
export type CalcSize = { size: string; serving?: string; price: string };
export type CalcItem = {
  name: string;
  category: string;
  kind: "drink" | "food";
  milkProfile: "full" | "splash" | "none";
  hasWhipDefault: boolean;
  image?: string;
  calories: number;
  sugar?: number;
  protein?: number;
  caffeine?: number;
  sizes: CalcSize[];
};

export const CALCULATOR_ITEMS: CalcItem[] = [
  {
    "name": "Butter Croissant",
    "category": "Croissants & Danishes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-butter-croissant-single.webp",
    "calories": 250,
    "sugar": 4,
    "protein": 5,
    "sizes": [
      {
        "size": "One portion",
        "serving": "62 g",
        "price": "$5.20"
      }
    ]
  },
  {
    "name": "Chocolate Croissant",
    "category": "Croissants & Danishes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-chocolate-croissant-single.webp",
    "calories": 300,
    "sugar": 11,
    "sizes": [
      {
        "size": "One portion",
        "serving": "80 g",
        "price": "$5.80"
      }
    ]
  },
  {
    "name": "Cheese Danish",
    "category": "Croissants & Danishes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-cheese-danish-single.webp",
    "calories": 290,
    "sugar": 11,
    "sizes": [
      {
        "size": "One portion",
        "serving": "80 g",
        "price": "$5.25"
      }
    ]
  },
  {
    "name": "Ham & Swiss Croissant",
    "category": "Croissants & Danishes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-ham-swiss-croissant-single.webp",
    "calories": 330,
    "sugar": 6,
    "protein": 14,
    "sizes": [
      {
        "size": "One portion",
        "serving": "102 g",
        "price": "$6.45"
      }
    ]
  },
  {
    "name": "Cookie Croissant Swirl",
    "category": "Croissants & Danishes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-cookie-croissant-swirl-single.webp",
    "calories": 270,
    "sugar": 13,
    "sizes": [
      {
        "size": "One portion",
        "serving": "62 g",
        "price": "$5.80"
      }
    ]
  },
  {
    "name": "Cinnamon Pull-Apart",
    "category": "Croissants & Danishes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-cinnamon-pull-apart-single.webp",
    "calories": 300,
    "sugar": 13,
    "sizes": [
      {
        "size": "One portion",
        "serving": "82 g",
        "price": "$5.25"
      }
    ]
  },
  {
    "name": "Banana, Walnut & Pecan Loaf",
    "category": "Loaves & Banana Bread",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-banana-walnut-pecan-loaf-single.webp",
    "calories": 380,
    "sugar": 26,
    "sizes": [
      {
        "size": "One portion",
        "serving": "113 g",
        "price": "$5.55"
      }
    ]
  },
  {
    "name": "Iced Lemon Loaf",
    "category": "Loaves & Banana Bread",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-lemon-loaf-single.webp",
    "calories": 410,
    "sugar": 36,
    "sizes": [
      {
        "size": "One portion",
        "serving": "115 g",
        "price": "$5.55"
      }
    ]
  },
  {
    "name": "Pumpkin & Pepita Loaf",
    "category": "Loaves & Banana Bread",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-pumpkin-pepita-loaf-single.webp",
    "calories": 360,
    "sugar": 31,
    "sizes": [
      {
        "size": "One portion",
        "serving": "113 g",
        "price": "$5.55"
      }
    ]
  },
  {
    "name": "Chocolate Pistachio Loaf",
    "category": "Loaves & Banana Bread",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-chocolate-pistachio-loaf-single.webp",
    "calories": 400,
    "sugar": 30,
    "sizes": [
      {
        "size": "One portion",
        "serving": "105 g",
        "price": "$5.55"
      }
    ]
  },
  {
    "name": "Blueberry Streusel Muffin",
    "category": "Muffins, Scones & Coffee Cake",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-blueberry-streusel-muffin-single.webp",
    "calories": 370,
    "sugar": 27,
    "protein": 5,
    "sizes": [
      {
        "size": "One portion",
        "serving": "105 g",
        "price": "$5.10"
      }
    ]
  },
  {
    "name": "Petite Vanilla Bean Scone",
    "category": "Muffins, Scones & Coffee Cake",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-petite-vanilla-bean-scone-single.webp",
    "calories": 140,
    "sugar": 9,
    "sizes": [
      {
        "size": "One portion",
        "serving": "33 g",
        "price": "$2.90"
      }
    ]
  },
  {
    "name": "Cinnamon Coffee Cake",
    "category": "Muffins, Scones & Coffee Cake",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-cinnamon-coffee-cake-single.webp",
    "calories": 380,
    "sugar": 35,
    "sizes": [
      {
        "size": "One portion",
        "serving": "100 g",
        "price": "$5.40"
      }
    ]
  },
  {
    "name": "Pumpkin Mini Pie",
    "category": "Mini Pies & Pumpkin Muffin",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-pumpkin-mini-pie-single.webp",
    "calories": 210,
    "sugar": 13,
    "sizes": [
      {
        "size": "One portion",
        "serving": "71 g",
        "price": "$4.75"
      }
    ]
  },
  {
    "name": "Pecan Mini Pie",
    "category": "Mini Pies & Pumpkin Muffin",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-pecan-mini-pie-single.webp",
    "calories": 250,
    "sugar": 14,
    "sizes": [
      {
        "size": "One portion",
        "serving": "58 g",
        "price": "$4.75"
      }
    ]
  },
  {
    "name": "Apple Crumble Mini Pie",
    "category": "Mini Pies & Pumpkin Muffin",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-apple-crumble-mini-pie-single.webp",
    "calories": 290,
    "sugar": 17,
    "sizes": [
      {
        "size": "One portion",
        "serving": "81 g",
        "price": "$4.75"
      }
    ]
  },
  {
    "name": "Pumpkin Cream Cheese Muffin",
    "category": "Mini Pies & Pumpkin Muffin",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-pumpkin-cream-cheese-muffin-single.webp",
    "calories": 350,
    "sugar": 34,
    "sizes": [
      {
        "size": "One portion",
        "serving": "113 g",
        "price": "$5.40"
      }
    ]
  },
  {
    "name": "Plain Bagel",
    "category": "Bagels",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-plain-bagel-single.webp",
    "calories": 250,
    "sugar": 5,
    "protein": 9,
    "sizes": [
      {
        "size": "One portion",
        "serving": "100 g",
        "price": "$3.85"
      }
    ]
  },
  {
    "name": "Everything Bagel",
    "category": "Bagels",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-everything-bagel-single.webp",
    "calories": 270,
    "sugar": 5,
    "protein": 10,
    "sizes": [
      {
        "size": "One portion",
        "serving": "102 g",
        "price": "$4.15"
      }
    ]
  },
  {
    "name": "Chocolate Chip Cookie",
    "category": "Cookies, Brownies & Sweet Treats",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-chocolate-chip-cookie-single.webp",
    "calories": 370,
    "sugar": 31,
    "sizes": [
      {
        "size": "One portion",
        "serving": "80 g",
        "price": "$4.10"
      }
    ]
  },
  {
    "name": "Double Chocolate Brownie",
    "category": "Cookies, Brownies & Sweet Treats",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-double-chocolate-brownie-single.webp",
    "calories": 480,
    "sugar": 37,
    "sizes": [
      {
        "size": "One portion",
        "serving": "104 g",
        "price": "$5.25"
      }
    ]
  },
  {
    "name": "Berry Blondie",
    "category": "Cookies, Brownies & Sweet Treats",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-berry-blondie-single.webp",
    "calories": 300,
    "sugar": 26,
    "sizes": [
      {
        "size": "One portion",
        "serving": "78 g",
        "price": "$5.25"
      }
    ]
  },
  {
    "name": "Dubai Chocolate Bite",
    "category": "Cookies, Brownies & Sweet Treats",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-dubai-chocolate-bite-single.webp",
    "calories": 220,
    "sugar": 6,
    "sizes": [
      {
        "size": "One portion",
        "serving": "45 g",
        "price": "$3.95"
      }
    ]
  },
  {
    "name": "Birthday Cake Pop",
    "category": "Cake Pops",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-birthday-cake-pop-single.webp",
    "calories": 160,
    "sugar": 16,
    "sizes": [
      {
        "size": "One portion",
        "serving": "38 g",
        "price": "$4.50"
      }
    ]
  },
  {
    "name": "Chocolate Cake Pop",
    "category": "Cake Pops",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-chocolate-cake-pop-single.webp",
    "calories": 150,
    "sugar": 16,
    "sizes": [
      {
        "size": "One portion",
        "serving": "38 g",
        "price": "$4.50"
      }
    ]
  },
  {
    "name": "Unicorn Cake Pop",
    "category": "Cake Pops",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-unicorn-cake-pop-single.webp",
    "calories": 170,
    "sugar": 17,
    "sizes": [
      {
        "size": "One portion",
        "serving": "42 g",
        "price": "$4.90"
      }
    ]
  },
  {
    "name": "Hedgehog Cake Pop",
    "category": "Cake Pops",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-hedgehog-cake-pop-single.webp",
    "calories": 160,
    "sugar": 15,
    "sizes": [
      {
        "size": "One portion",
        "serving": "41 g",
        "price": "$4.90"
      }
    ]
  },
  {
    "name": "Sweet Cream Cheese Icing",
    "category": "Bakery Dips & Spreads",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-sweet-cream-cheese-icing-single.webp",
    "calories": 140,
    "sugar": 11,
    "sizes": [
      {
        "size": "One portion",
        "serving": "56 g",
        "price": "$1.65"
      }
    ]
  },
  {
    "name": "Avocado Spread",
    "category": "Bakery Dips & Spreads",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-avocado-spread-single.webp",
    "calories": 90,
    "sugar": 0,
    "protein": 1,
    "sizes": [
      {
        "size": "One portion",
        "serving": "57 g",
        "price": "$1.65"
      }
    ]
  },
  {
    "name": "Blonde Roast - Starbucks® Sunsera",
    "category": "Brewed Coffee Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-blonde-roast-starbucks-sunsera-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$2.60"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$2.74"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$2.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$3.25"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Featured Dark Roast - Starbucks 1971 Roast™",
    "category": "Brewed Coffee Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-featured-dark-roast-starbucks-1971-roasttm-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$2.60"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$2.74"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$2.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$3.25"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Medium Roast - Pike Place® Roast",
    "category": "Brewed Coffee Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-medium-roast-pike-place-roast-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$2.60"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$2.74"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$2.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$3.25"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Half-Caff – Pike Place® Roast",
    "category": "Brewed Coffee Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-half-caff-pike-place-roast-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$2.90"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.04"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$3.25"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$3.55"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Coffee Traveler – Pike Place® Roast",
    "category": "Brewed Coffee Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-coffee-traveler-decaf-pike-place-roast-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Traveler",
        "serving": "8 fl oz",
        "price": "$25.00"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Caffè Misto",
    "category": "Brewed Coffee Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-caffe-misto-hot.webp",
    "calories": 110,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.73"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.84"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.00"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$4.40"
      }
    ],
    "sugar": 10
  },
  {
    "name": "Decaf Roast - Pike Place® Roast",
    "category": "Brewed Coffee Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-blonde-roast-starbucks-sunsera-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$2.88"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.02"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$3.23"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$3.53"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Coffee Traveler – Decaf Pike Place® Roast",
    "category": "Brewed Coffee Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-coffee-traveler-decaf-pike-place-roast-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Traveler",
        "serving": "8 fl oz",
        "price": "$25.00"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Brown Sugar Oatmilk Cortado",
    "category": "Espresso & Cortado Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-brown-sugar-oatmilk-cortado-hot.webp",
    "calories": 130,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$4.25"
      }
    ],
    "sugar": 14
  },
  {
    "name": "Cortado",
    "category": "Espresso & Cortado Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-cortado-hot.webp",
    "calories": 90,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.72"
      }
    ],
    "sugar": 6
  },
  {
    "name": "Pecan Cortado",
    "category": "Espresso & Cortado Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/seasonal/pecan-cortado.webp",
    "calories": 130,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.75"
      }
    ],
    "sugar": 17
  },
  {
    "name": "Pistachio Cortado",
    "category": "Espresso & Cortado Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-pistachio-cortado-hot.webp",
    "calories": 150,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$4.25"
      }
    ],
    "sugar": 19
  },
  {
    "name": "Caffè Americano",
    "category": "Espresso & Cortado Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-caffe-americano-hot.webp",
    "calories": 15,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$4.16"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.26"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.66"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$4.86"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Espresso",
    "category": "Espresso & Cortado Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-espresso-hot.webp",
    "calories": 10,
    "sizes": [
      {
        "size": "Solo",
        "serving": "0.75 fl oz",
        "price": "$3.84"
      },
      {
        "size": "Doppio",
        "serving": "1.5 fl oz",
        "price": "$4.19"
      },
      {
        "size": "Triple",
        "serving": "2.25 fl oz",
        "price": "$4.54"
      },
      {
        "size": "Quad",
        "serving": "3 fl oz",
        "price": "$4.89"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Espresso Con Panna",
    "category": "Espresso & Cortado Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-espresso-con-panna-hot.webp",
    "calories": 35,
    "sizes": [
      {
        "size": "Solo",
        "serving": "0.75 fl oz",
        "price": "$3.95"
      },
      {
        "size": "Doppio",
        "serving": "1.5 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Triple",
        "serving": "2.25 fl oz",
        "price": "$4.65"
      },
      {
        "size": "Quad",
        "serving": "3 fl oz",
        "price": "$5.00"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Espresso Macchiato",
    "category": "Espresso & Cortado Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-espresso-macchiato-hot.webp",
    "calories": 15,
    "sizes": [
      {
        "size": "Solo",
        "serving": "0.8 fl oz",
        "price": "$3.90"
      },
      {
        "size": "Doppio",
        "serving": "1.6 fl oz",
        "price": "$4.25"
      },
      {
        "size": "Triple",
        "serving": "2.3 fl oz",
        "price": "$4.60"
      },
      {
        "size": "Quad",
        "serving": "3.1 fl oz",
        "price": "$4.95"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Flat White",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-flat-white-hot.webp",
    "calories": 220,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.45"
      }
    ],
    "sugar": 17
  },
  {
    "name": "Caffè Mocha",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-caffe-mocha-hot.webp",
    "calories": 370,
    "sugar": 35,
    "protein": 14,
    "caffeine": 175,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.34"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.74"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.24"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.74"
      }
    ]
  },
  {
    "name": "Pecan Crunch Latte",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-pecan-crunch-latte-hot.webp",
    "calories": 260,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$6.38"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.49"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.79"
      }
    ],
    "sugar": 37
  },
  {
    "name": "Starbucks® Blonde Vanilla Latte",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-starbucks-blonde-vanilla-latte-hot.webp",
    "calories": 250,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.08"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.20"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.39"
      }
    ],
    "sugar": 35
  },
  {
    "name": "Caffè Latte",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-caffe-latte-hot.webp",
    "calories": 190,
    "sugar": 18,
    "protein": 13,
    "caffeine": 150,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$4.77"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.91"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.47"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.02"
      }
    ]
  },
  {
    "name": "Cappuccino",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-cappuccino-hot.webp",
    "calories": 140,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$4.93"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.04"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.80"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.41"
      }
    ],
    "sugar": 12
  },
  {
    "name": "Caramel Macchiato",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-caramel-macchiato-hot.webp",
    "calories": 250,
    "sugar": 33,
    "protein": 10,
    "caffeine": 150,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.90"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.30"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.80"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.30"
      }
    ]
  },
  {
    "name": "Cinnamon Dolce Latte",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-cinnamon-dolce-latte-hot.webp",
    "calories": 340,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.10"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.20"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.40"
      }
    ],
    "sugar": 40
  },
  {
    "name": "Lavender Latte",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-lavender-latte-hot.webp",
    "calories": 240,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.08"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.20"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.40"
      }
    ],
    "sugar": 32
  },
  {
    "name": "Pistachio Latte",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-pistachio-latte-hot.webp",
    "calories": 320,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.45"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.65"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.25"
      }
    ],
    "sugar": 45
  },
  {
    "name": "Pumpkin Spice Latte",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-pumpkin-spice-latte-hot.webp",
    "calories": 390,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$6.45"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.45"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.95"
      }
    ],
    "sugar": 50
  },
  {
    "name": "Toasted Coconut Latte",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-caffe-latte-hot.webp",
    "calories": 230,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.08"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.19"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.49"
      }
    ],
    "sugar": 30
  },
  {
    "name": "White Chocolate Mocha",
    "category": "Hot Latte, Mocha & Cappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-white-chocolate-mocha-hot.webp",
    "calories": 390,
    "sugar": 53,
    "protein": 14,
    "caffeine": 150,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$6.12"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.52"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.02"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.52"
      }
    ]
  },
  {
    "name": "Nitro Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-nitro-cold-brew-iced.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.98"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Vanilla Sweet Cream Nitro Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-vanilla-sweet-cream-nitro-cold-brew-iced.webp",
    "calories": 70,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.47"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.02"
      }
    ],
    "sugar": 4
  },
  {
    "name": "Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-cold-brew-iced.webp",
    "calories": 5,
    "sugar": 0,
    "protein": 0,
    "caffeine": 205,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.67"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.17"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.17"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.57"
      }
    ]
  },
  {
    "name": "Chocolate Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coldbrew/starbucks-chocolate-cream-cold-brew-iced.webp",
    "calories": 240,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.60"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 ct",
        "price": "$6.16"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.47"
      }
    ],
    "sugar": 25
  },
  {
    "name": "Nondairy Chocolate Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coldbrew/starbucks-nondairy-chocolate-cream-cold-brew-iced.webp",
    "calories": 190,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.15"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.71"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.02"
      }
    ],
    "sugar": 22
  },
  {
    "name": "Cold Brew with Nondairy Vanilla Sweet Cream Cold Foam",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coldbrew/starbucks-cold-brew-with-nondairy-vanilla-sweet-cream-cold-foam-iced.webp",
    "calories": 160,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.15"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.71"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.02"
      }
    ],
    "sugar": 18
  },
  {
    "name": "Nondairy Salted Caramel Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coldbrew/starbucks-nondairy-salted-caramel-cream-cold-brew-iced.webp",
    "calories": 150,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.60"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.16"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.47"
      }
    ],
    "sugar": 19
  },
  {
    "name": "Nondairy Vanilla Sweet Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coldbrew/starbucks-nondairy-vanilla-sweet-cream-cold-brew-iced.webp",
    "calories": 100,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.16"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.91"
      }
    ],
    "sugar": 13
  },
  {
    "name": "Orange Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coldbrew/starbucks-orange-cream-cold-brew-iced.webp",
    "calories": 240,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.92"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.79"
      }
    ],
    "sugar": 27
  },
  {
    "name": "Pistachio Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coldbrew/starbucks-pistachio-cream-cold-brew-iced.webp",
    "calories": 250,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.26"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.49"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.80"
      }
    ],
    "sugar": 32
  },
  {
    "name": "Pumpkin Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-pumpkin-cream-cold-brew-iced.webp",
    "calories": 250,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.42"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.98"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.29"
      }
    ],
    "sugar": 31
  },
  {
    "name": "Salted Caramel Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-salted-caramel-cream-cold-brew-iced.webp",
    "calories": 240,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.57"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.16"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.53"
      }
    ],
    "sugar": 26
  },
  {
    "name": "Toasted Coconut Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coldbrew/starbucks-toasted-coconut-cream-cold-brew-iced.webp",
    "calories": 240,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.17"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.50"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.73"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.04"
      }
    ],
    "sugar": 27
  },
  {
    "name": "Vanilla Sweet Cream Cold Brew",
    "category": "Cold Brew & Nitro Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-vanilla-sweet-cream-cold-brew-iced.webp",
    "calories": 110,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.27"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.76"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.93"
      }
    ],
    "sugar": 14
  },
  {
    "name": "Iced Brown Sugar Oatmilk Shaken Espresso",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-brown-sugar-oatmilk-shaken-espresso-iced.webp",
    "calories": 150,
    "sugar": 15,
    "protein": 2,
    "caffeine": 255,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.07"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.57"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.07"
      }
    ]
  },
  {
    "name": "Iced Hazelnut Oatmilk Shaken Espresso",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-hazelnut-oatmilk-shaken-espresso-iced.webp",
    "calories": 150,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.07"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.57"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.07"
      }
    ],
    "sugar": 16
  },
  {
    "name": "Iced Horchata Shaken Espresso",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-horchata-shaken-espresso-iced.webp",
    "calories": 150,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.45"
      }
    ],
    "sugar": 16
  },
  {
    "name": "Iced Pumpkin Cream Shaken Espresso",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-pumpkin-cream-shaken-espresso-iced.webp",
    "calories": 310,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.45"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.95"
      }
    ],
    "sugar": 37
  },
  {
    "name": "Aerocano",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-aerocano-iced.webp",
    "calories": 15,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.74"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.50"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.04"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Caramel Aerocano",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-caramel-aerocano-iced.webp",
    "calories": 80,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.24"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.00"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.54"
      }
    ],
    "sugar": 16
  },
  {
    "name": "Iced Caffè Americano",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-iced-caffe-americano-iced.webp",
    "calories": 15,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.92"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$4.80"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Iced Shaken Espresso",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-shaken-espresso-iced.webp",
    "calories": 100,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.45"
      }
    ],
    "sugar": 14
  },
  {
    "name": "Iced Coffee",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-coffee-iced.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.63"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.17"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.39"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Iced Espresso",
    "category": "Iced Coffee, Americano & Shaken Espresso Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-espresso-iced.webp",
    "calories": 10,
    "sizes": [
      {
        "size": "Solo",
        "serving": "0.75 fl oz",
        "price": "$5.60"
      },
      {
        "size": "Doppio",
        "serving": "1.5 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Triple",
        "serving": "2.25 fl oz",
        "price": "$6.30"
      },
      {
        "size": "Quad",
        "serving": "3 fl oz",
        "price": "$6.65"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Iced Flat White",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-flat-white-iced.webp",
    "calories": 150,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.18"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.27"
      }
    ],
    "sugar": 11
  },
  {
    "name": "Iced Caffè Mocha",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-caff-mocha-iced.webp",
    "calories": 350,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.45"
      }
    ],
    "sugar": 30
  },
  {
    "name": "Iced Banana Bread Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/fall/iced-banana-bread-latte.webp",
    "calories": 360,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.50"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.04"
      }
    ],
    "sugar": 47
  },
  {
    "name": "Iced Pecan Crunch Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/seasonal/iced-pecan-crunch-latte.webp",
    "calories": 380,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.69"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.45"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.99"
      }
    ],
    "sugar": 43
  },
  {
    "name": "Iced Starbucks® Blonde Vanilla Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-starbucks-blonde-vanilla-latte-iced.webp",
    "calories": 190,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.40"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.49"
      }
    ],
    "sugar": 28
  },
  {
    "name": "Iced Dubai Chocolate Mocha",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-dubai-chocolate-mocha-iced.webp",
    "calories": 470,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.41"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.50"
      }
    ],
    "sugar": 57
  },
  {
    "name": "Iced Caffè Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-caffe-latte-iced.webp",
    "calories": 130,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.02"
      }
    ],
    "sugar": 11
  },
  {
    "name": "Iced Caramel Macchiato",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-caramel-macchiato-iced.webp",
    "calories": 250,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.85"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.35"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.85"
      }
    ],
    "sugar": 34
  },
  {
    "name": "Iced Cinnamon Dolce Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-cinnamon-dolce-latte-iced.webp",
    "calories": 300,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.40"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.49"
      }
    ],
    "sugar": 35
  },
  {
    "name": "Iced Lavender Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-lavender-latte-iced.webp",
    "calories": 180,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.40"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.49"
      }
    ],
    "sugar": 25
  },
  {
    "name": "Iced Pistachio Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-pistachio-latte-iced.webp",
    "calories": 260,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.40"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.49"
      }
    ],
    "sugar": 40
  },
  {
    "name": "Iced Pumpkin Spice Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/coffee/starbucks-iced-pumpkin-spice-latte-iced.webp",
    "calories": 370,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.25"
      }
    ],
    "sugar": 45
  },
  {
    "name": "Iced Toasted Coconut Latte",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-caffe-latte-iced.webp",
    "calories": 170,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.19"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.49"
      }
    ],
    "sugar": 24
  },
  {
    "name": "Iced White Chocolate Mocha",
    "category": "Iced Latte & Macchiato Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/nutrition/starbucks-iced-white-chocolate-mocha-iced.webp",
    "calories": 390,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.45"
      }
    ],
    "sugar": 42
  },
  {
    "name": "Iced Vanilla Protein Cream Shaken Espresso",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/protein/iced-vanilla-protein-cream-shaken-espresso.webp",
    "calories": 410,
    "protein": 19,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.50"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.50"
      }
    ],
    "sugar": 28
  },
  {
    "name": "Vanilla Protein Cream Cold Brew",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-salted-caramel-cream-cold-brew-iced.webp",
    "calories": 300,
    "protein": 17,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.88"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.37"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.54"
      }
    ],
    "sugar": 23
  },
  {
    "name": "Caramel Protein Latte",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/protein/caramel-protein-latte.webp",
    "calories": 320,
    "protein": 27,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.79"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.29"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.75"
      }
    ],
    "sugar": 37
  },
  {
    "name": "Iced Caramel Protein Latte",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/protein/iced-caramel-protein-latte.webp",
    "calories": 280,
    "protein": 29,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.75"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.59"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.25"
      }
    ],
    "sugar": 31
  },
  {
    "name": "Iced Sugar-Free Caramel Protein Latte",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/protein/iced-caramel-protein-latte.webp",
    "calories": 200,
    "protein": 29,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.50"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.50"
      }
    ],
    "sugar": 9
  },
  {
    "name": "Iced Sugar-Free Vanilla Protein Latte",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-vanilla-protein-latte-iced.webp",
    "calories": 200,
    "protein": 29,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.20"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.80"
      }
    ],
    "sugar": 9
  },
  {
    "name": "Iced Vanilla Protein Latte",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-vanilla-protein-latte-iced.webp",
    "calories": 270,
    "protein": 29,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.99"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.70"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.20"
      }
    ],
    "sugar": 29
  },
  {
    "name": "Sugar-Free Caramel Protein Latte",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/protein/sugar-free-caramel-protein-latte.webp",
    "calories": 230,
    "protein": 27,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$6.20"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.50"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.40"
      }
    ],
    "sugar": 15
  },
  {
    "name": "Sugar-Free Vanilla Protein Latte",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-vanilla-protein-latte-hot.webp",
    "calories": 230,
    "protein": 27,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$6.20"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.50"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.40"
      }
    ],
    "sugar": 15
  },
  {
    "name": "Vanilla Protein Latte",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-vanilla-protein-latte-hot.webp",
    "calories": 310,
    "protein": 27,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$4.89"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.29"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$8.65"
      }
    ],
    "sugar": 34
  },
  {
    "name": "Protein Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-protein-matcha-hot.webp",
    "calories": 300,
    "protein": 28,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.44"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.85"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.19"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.60"
      }
    ],
    "sugar": 30
  },
  {
    "name": "Sugar-Free Vanilla Protein Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-sugar-free-vanilla-protein-matcha-hot.webp",
    "calories": 240,
    "protein": 28,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$6.15"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.35"
      }
    ],
    "sugar": 16
  },
  {
    "name": "Caramel Protein Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-protein-matcha-hot.webp",
    "calories": 310,
    "protein": 28,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.69"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.29"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.85"
      }
    ],
    "sugar": 32
  },
  {
    "name": "Iced Caramel Protein Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-protein-matcha-iced.webp",
    "calories": 270,
    "protein": 31,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.75"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.57"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.25"
      }
    ],
    "sugar": 24
  },
  {
    "name": "Iced Protein Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-protein-matcha-iced.webp",
    "calories": 260,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.35"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.19"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.50"
      }
    ],
    "sugar": 23
  },
  {
    "name": "Iced Sugar-Free Caramel Protein Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-protein-matcha-iced.webp",
    "calories": 210,
    "protein": 31,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.09"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.89"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.69"
      }
    ],
    "sugar": 10
  },
  {
    "name": "Iced Sugar-Free Vanilla Protein Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-protein-matcha-iced.webp",
    "calories": 210,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.20"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.80"
      }
    ],
    "sugar": 10
  },
  {
    "name": "Sugar-Free Caramel Protein Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-protein-matcha-hot.webp",
    "calories": 240,
    "protein": 28,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$6.15"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$7.35"
      }
    ],
    "sugar": 16
  },
  {
    "name": "Iced Banana Protein Cream Matcha",
    "category": "Protein Drinks Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-banana-protein-cream-matcha-iced.webp",
    "calories": 400,
    "protein": 23,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.54"
      }
    ],
    "sugar": 38
  },
  {
    "name": "Iced Banana Bread Chai",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-banana-bread-chai-iced.webp",
    "calories": 350,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.40"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.49"
      }
    ],
    "sugar": 48
  },
  {
    "name": "Iced Chai Latte",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-chai-latte-iced.webp",
    "calories": 190,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.26"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.48"
      }
    ],
    "sugar": 31
  },
  {
    "name": "Iced Lavender Cream Chai",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-lavender-cream-chai-iced.webp",
    "calories": 380,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.39"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$8.15"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.69"
      }
    ],
    "sugar": 48
  },
  {
    "name": "Iced Mango Cream Chai",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-mango-cream-chai-iced.webp",
    "calories": 310,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.39"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$8.15"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.69"
      }
    ],
    "sugar": 41
  },
  {
    "name": "Iced Orange Cream Chai",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-orange-cream-chai-iced.webp",
    "calories": 390,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.19"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.49"
      }
    ],
    "sugar": 48
  },
  {
    "name": "Iced Pumpkin Cream Chai",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-pumpkin-cream-chai-iced.webp",
    "calories": 400,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.39"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$8.15"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.69"
      }
    ],
    "sugar": 55
  },
  {
    "name": "Chai Latte",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-chai-latte-hot.webp",
    "calories": 200,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.28"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.15"
      }
    ],
    "sugar": 31
  },
  {
    "name": "Pumpkin Spice Chai",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-pumpkin-spice-chai-hot.webp",
    "calories": 260,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$7.08"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.19"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.49"
      }
    ],
    "sugar": 43
  },
  {
    "name": "Iced Chaider",
    "category": "Chai Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-chaider-iced.webp",
    "calories": 90,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.41"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.17"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.71"
      }
    ],
    "sugar": 20
  },
  {
    "name": "Iced Matcha Latte",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-matcha-latte-iced.webp",
    "calories": 190,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.26"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.48"
      }
    ],
    "sugar": 25
  },
  {
    "name": "Matcha Crème Frappuccino® Blended Beverage",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/tea/starbucks-matcha-creme-frappuccino-blended-beverage-iced.webp",
    "calories": 320,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.26"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.80"
      }
    ],
    "sugar": 45
  },
  {
    "name": "Matcha Latte",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-matcha-latte-hot.webp",
    "calories": 220,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.28"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.15"
      }
    ],
    "sugar": 29
  },
  {
    "name": "Iced Dubai Chocolate Matcha",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-dubai-chocolate-matcha-iced.webp",
    "calories": 400,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.80"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.35"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.89"
      }
    ],
    "sugar": 45
  },
  {
    "name": "Iced Banana Bread Matcha",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-banana-bread-matcha-iced.webp",
    "calories": 330,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.80"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.35"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.89"
      }
    ],
    "sugar": 39
  },
  {
    "name": "Iced Double Berry Matcha",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-double-berry-matcha-iced.webp",
    "calories": 310,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$7.34"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.89"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$8.43"
      }
    ],
    "sugar": 37
  },
  {
    "name": "Iced Lavender Cream Matcha",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-lavender-cream-matcha-iced.webp",
    "calories": 350,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.40"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.49"
      }
    ],
    "sugar": 38
  },
  {
    "name": "Iced Mango Cream Matcha",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-mango-cream-matcha-iced.webp",
    "calories": 270,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.40"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.49"
      }
    ],
    "sugar": 31
  },
  {
    "name": "Iced Orange Cream Matcha",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-orange-cream-matcha-iced.webp",
    "calories": 350,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.80"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.35"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.89"
      }
    ],
    "sugar": 37
  },
  {
    "name": "Iced Pumpkin Cream Matcha",
    "category": "Matcha Caffeine Content",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-pumpkin-cream-matcha-iced.webp",
    "calories": 350,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.19"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.49"
      }
    ],
    "sugar": 39
  },
  {
    "name": "Earl Grey Tea",
    "category": "Hot Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-earl-grey-tea-hot.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.65"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.76"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$4.84"
      }
    ],
    "sugar": 0
  },
  {
    "name": "London Fog Latte",
    "category": "Hot Tea Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-london-fog-latte-hot.webp",
    "calories": 180,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.28"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.15"
      }
    ],
    "sugar": 29
  },
  {
    "name": "Royal English Breakfast Tea",
    "category": "Hot Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-royal-english-breakfast-tea-hot.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.65"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.76"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$4.84"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Chamomile Mint Blossom Tea",
    "category": "Hot Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-chamomile-mint-blossom-tea-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.65"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.76"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$4.30"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Emperor's Clouds & Mist® Tea",
    "category": "Hot Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-emperor-s-clouds-mist-tea-hot.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.65"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.76"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$4.84"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Honey Citrus Mint Tea",
    "category": "Hot Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-honey-citrus-mint-tea-hot.webp",
    "calories": 130,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$4.46"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.56"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.06"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$5.76"
      }
    ],
    "sugar": 30
  },
  {
    "name": "Mint Majesty® Tea",
    "category": "Hot Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-mint-majesty-tea-hot.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.65"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.76"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$4.84"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Iced London Fog Latte",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-london-fog-latte-iced.webp",
    "calories": 140,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.26"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.48"
      }
    ],
    "sugar": 25
  },
  {
    "name": "Iced Black Tea",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-black-tea-iced.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.97"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.06"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.28"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Iced Black Tea Lemonade",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-black-tea-lemonade-iced.webp",
    "calories": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.84"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.93"
      }
    ],
    "sugar": 11
  },
  {
    "name": "Iced Green Tea",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-green-tea-iced.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.97"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.06"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.28"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Iced Green Tea Lemonade",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-green-tea-lemonade-iced.webp",
    "calories": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.84"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.93"
      }
    ],
    "sugar": 11
  },
  {
    "name": "Iced Peach Green Tea",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-peach-green-tea-iced.webp",
    "calories": 60,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.84"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.93"
      }
    ],
    "sugar": 12
  },
  {
    "name": "Iced Peach Green Tea Lemonade",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-iced-peach-green-tea-lemonade-iced.webp",
    "calories": 80,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.26"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.48"
      }
    ],
    "sugar": 18
  },
  {
    "name": "Iced Passion Tango® Tea",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-passion-tango-tea-iced.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.97"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.06"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.28"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Iced Passion Tango® Tea Lemonade",
    "category": "Iced Tea Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/tea/starbucks-iced-passion-tango-tea-lemonade-iced.webp",
    "calories": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.30"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.84"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.39"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.93"
      }
    ],
    "sugar": 11
  },
  {
    "name": "Cannon Ball Drink",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-cannon-ball-drink-iced.webp",
    "calories": 160,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.80"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.35"
      }
    ],
    "sugar": 34
  },
  {
    "name": "Dragon Drink®",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-dragon-drink-iced.webp",
    "calories": 140,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.78"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.98"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.48"
      }
    ],
    "sugar": 24
  },
  {
    "name": "Mango Dragonfruit Lemonade Refresher",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-mango-dragonfruit-lemonade-energy-refresher-iced.webp",
    "calories": 140,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.27"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.47"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.97"
      }
    ],
    "sugar": 31
  },
  {
    "name": "Mango Dragonfruit Refresher",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-mango-dragonfruit-refresher-iced.webp",
    "calories": 90,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.43"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.43"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.93"
      }
    ],
    "sugar": 20
  },
  {
    "name": "Mango Dream",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/refreshers/starbucks-mango-dream-iced.webp",
    "calories": 170,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.99"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.29"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.05"
      }
    ],
    "sugar": 32
  },
  {
    "name": "Mango Strawberry Lemonade Refresher",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/refreshers/starbucks-mango-strawberry-lemonade-refresher-iced.webp",
    "calories": 180,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.55"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.18"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.64"
      }
    ],
    "sugar": 39
  },
  {
    "name": "Mango Strawberry Refresher",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-mango-strawberry-refresher-iced.webp",
    "calories": 130,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.54"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.30"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.62"
      }
    ],
    "sugar": 28
  },
  {
    "name": "Pink Cannon Ball Drink",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/refreshers/starbucks-pink-cannon-ball-drink-iced.webp",
    "calories": 150,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.70"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.70"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.20"
      }
    ],
    "sugar": 27
  },
  {
    "name": "Pink Drink",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-pink-drink-iced.webp",
    "calories": 140,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.95"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.95"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.45"
      }
    ],
    "sugar": 25
  },
  {
    "name": "Strawberry Açaí Lemonade Refresher",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-strawberry-acai-lemonade-energy-refresher-iced.webp",
    "calories": 140,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.28"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.91"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.37"
      }
    ],
    "sugar": 32
  },
  {
    "name": "Strawberry Açaí Refresher",
    "category": "Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-strawberry-acai-refresher-iced.webp",
    "calories": 90,
    "caffeine": 50,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.05"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.35"
      }
    ],
    "sugar": 21
  },
  {
    "name": "Cannon Ball Energy Drink",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-cannon-ball-drink-iced.webp",
    "calories": 160,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 34
  },
  {
    "name": "Dragon Energy Drink",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-dragon-drink-iced.webp",
    "calories": 140,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 24
  },
  {
    "name": "Mango Dragonfruit Energy Refresher",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-mango-dragonfruit-refresher-iced.webp",
    "calories": 100,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 20
  },
  {
    "name": "Mango Dragonfruit Lemonade Energy Refresher",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-mango-dragonfruit-lemonade-energy-refresher-iced.webp",
    "calories": 140,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 31
  },
  {
    "name": "Mango Dream Energy Drink",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/refreshers/starbucks-mango-dream-iced.webp",
    "calories": 170,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 32
  },
  {
    "name": "Mango Strawberry Energy Refresher",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-mango-strawberry-refresher-iced.webp",
    "calories": 130,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 28
  },
  {
    "name": "Mango Strawberry Lemonade Energy Refresher",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/refreshers/starbucks-mango-strawberry-lemonade-refresher-iced.webp",
    "calories": 180,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 39
  },
  {
    "name": "Pink Cannon Ball Energy Drink",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/refreshers/starbucks-pink-cannon-ball-drink-iced.webp",
    "calories": 160,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 27
  },
  {
    "name": "Pink Energy Drink",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-pink-drink-iced.webp",
    "calories": 140,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 25
  },
  {
    "name": "Strawberry Açaí Energy Refresher",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-strawberry-acai-refresher-iced.webp",
    "calories": 100,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 21
  },
  {
    "name": "Strawberry Açaí Lemonade Energy Refresher",
    "category": "Energy Refreshers Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-strawberry-acai-lemonade-energy-refresher-iced.webp",
    "calories": 150,
    "caffeine": 125,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 32
  },
  {
    "name": "Mocha Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-mocha-frappuccino-iced.webp",
    "calories": 370,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 51
  },
  {
    "name": "Pumpkin Spice Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/frappuccino/starbucks-pumpkin-spice-frappuccino-blended-beverage-iced.webp",
    "calories": 420,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.65"
      }
    ],
    "sugar": 65
  },
  {
    "name": "Coffee Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/coffee/starbucks-coffee-frappuccino-blended-beverage-iced.webp",
    "calories": 230,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.48"
      }
    ],
    "sugar": 45
  },
  {
    "name": "Mocha Cookie Crumble Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-mocha-cookie-crumble-frappuccino-iced.webp",
    "calories": 480,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.52"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.02"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.52"
      }
    ],
    "sugar": 55
  },
  {
    "name": "Caramel Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-caramel-frappuccino-iced.webp",
    "calories": 380,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.98"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.98"
      }
    ],
    "sugar": 54
  },
  {
    "name": "Horchata Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/frappuccino/starbucks-horchata-frappuccino-blended-beverage-iced.webp",
    "calories": 400,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.55"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.95"
      }
    ],
    "sugar": 61
  },
  {
    "name": "Pistachio Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/frappuccino/starbucks-pistachio-frappuccino-blended-beverage-iced.webp",
    "calories": 380,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.55"
      }
    ],
    "sugar": 55
  },
  {
    "name": "Caramel Ribbon Crunch Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-caramel-ribbon-crunch-frappuccino-iced.webp",
    "calories": 470,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.98"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.98"
      }
    ],
    "sugar": 60
  },
  {
    "name": "Horchata Crème Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/frappuccino/starbucks-horchata-creme-frappuccino-blended-beverage-iced.webp",
    "calories": 380,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.55"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.95"
      }
    ],
    "sugar": 53
  },
  {
    "name": "Lavender Crème Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/frappuccino/starbucks-lavender-creme-frappuccino-blended-beverage-iced.webp",
    "calories": 370,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.75"
      }
    ],
    "sugar": 52
  },
  {
    "name": "Orange Cream Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/frappuccino/starbucks-orange-cream-frappuccino-blended-beverage-iced.webp",
    "calories": 320,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.30"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.00"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.70"
      }
    ],
    "sugar": 39
  },
  {
    "name": "Pistachio Crème Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/frappuccino/starbucks-pistachio-creme-frappuccino-blended-beverage-iced.webp",
    "calories": 360,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.71"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.58"
      }
    ],
    "sugar": 45
  },
  {
    "name": "Pumpkin Spice Crème Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/frappuccino/starbucks-pumpkin-spice-creme-frappuccino-blended-beverage-iced.webp",
    "calories": 360,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.55"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.95"
      }
    ],
    "sugar": 47
  },
  {
    "name": "Strawberry Crème Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-strawberry-creme-frappuccino-iced.webp",
    "calories": 370,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.78"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.98"
      }
    ],
    "sugar": 51
  },
  {
    "name": "Vanilla Bean Crème Frappuccino® Blended Beverage",
    "category": "Frappuccino Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-vanilla-bean-creme-frappuccino-iced.webp",
    "calories": 380,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.48"
      }
    ],
    "sugar": 52
  },
  {
    "name": "Hot Chocolate",
    "category": "Hot Chocolate, Lemonade & Milk Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-hot-chocolate-hot.webp",
    "calories": 370,
    "sizes": [
      {
        "size": "Kids",
        "serving": "8 fl oz",
        "price": "$5.45"
      },
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$5.45"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$6.48"
      }
    ],
    "sugar": 37
  },
  {
    "name": "Cold Milk",
    "category": "Hot Chocolate, Lemonade & Milk Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-cold-milk-iced.webp",
    "calories": 260,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.65"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.15"
      }
    ],
    "sugar": 25
  },
  {
    "name": "Lemonade",
    "category": "Hot Chocolate, Lemonade & Milk Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-lemonade-iced.webp",
    "calories": 120,
    "sizes": [
      {
        "size": "Kids",
        "serving": "12 fl oz",
        "price": "$2.95"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.95"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.45"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$4.95"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$5.25"
      }
    ],
    "sugar": 27
  },
  {
    "name": "Pistachio Crème",
    "category": "Hot Chocolate, Lemonade & Milk Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-pistachio-cr-me-hot.webp",
    "calories": 330,
    "sizes": [
      {
        "size": "Kids",
        "serving": "8 fl oz",
        "price": "$4.45"
      },
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.95"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$5.45"
      }
    ],
    "sugar": 47
  },
  {
    "name": "Steamed Milk",
    "category": "Hot Chocolate, Lemonade & Milk Caffeine",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-steamed-milk-hot.webp",
    "calories": 200,
    "sizes": [
      {
        "size": "Kids",
        "serving": "8 fl oz",
        "price": "$3.95"
      },
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.75"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$3.95"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.25"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$4.45"
      }
    ],
    "sugar": 19
  },
  {
    "name": "Strawberry Lemonade",
    "category": "Hot Chocolate, Lemonade & Milk Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-strawberry-lemonade-iced.webp",
    "calories": 190,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.95"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$5.45"
      }
    ],
    "sugar": 45
  },
  {
    "name": "Vanilla Crème",
    "category": "Hot Chocolate, Lemonade & Milk Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-vanilla-cr-me-hot.webp",
    "calories": 350,
    "sizes": [
      {
        "size": "Kids",
        "serving": "8 fl oz",
        "price": "$4.45"
      },
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$3.95"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$4.45"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$4.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$5.45"
      }
    ],
    "sugar": 43
  },
  {
    "name": "Starbucks® Iced Energy Blueberry Lemonade",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-starbucks-iced-energy-blueberry-lemonade-packaged.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "12 fl oz",
        "serving": "1 ct",
        "price": "$4.25"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Starbucks® Iced Energy Tropical Peach",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-starbucks-iced-energy-tropical-peach-packaged.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "12 fl oz",
        "serving": "1 ct",
        "price": "$4.25"
      }
    ],
    "sugar": 0
  },
  {
    "name": "DASANI® Water",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-dasani-water-packaged.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "20 fl oz",
        "serving": "20 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Ethos® Water",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/drinks/starbucks-ethos-water-packaged.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "23.7 fl oz",
        "serving": "23.7 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Evolution Fresh® Organic Defense Up®",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-evolution-fresh-organic-defense-up-packaged.webp",
    "calories": 170,
    "sizes": [
      {
        "size": "11 fl oz",
        "serving": "11 fl oz",
        "price": "$4.25"
      }
    ],
    "sugar": 37
  },
  {
    "name": "Evolution Fresh® Organic Super Fruit Greens",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-evolution-fresh-organic-super-fruit-greens-packaged.webp",
    "calories": 180,
    "sizes": [
      {
        "size": "11 fl oz",
        "serving": "11 fl oz",
        "price": "$4.25"
      }
    ],
    "sugar": 36
  },
  {
    "name": "Evolution Fresh® Pure Orange",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/drinks/starbucks-evolution-fresh-pure-orange-packaged.webp",
    "calories": 170,
    "sizes": [
      {
        "size": "11 fl oz",
        "serving": "11 fl oz",
        "price": "$4.25"
      }
    ],
    "sugar": 35
  },
  {
    "name": "Horizon Organic® Lowfat Chocolate Milk",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-horizon-organic-lowfat-chocolate-milk-packaged.webp",
    "calories": 150,
    "sizes": [
      {
        "size": "8 fl oz",
        "serving": "8 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 22
  },
  {
    "name": "Horizon Organic® Lowfat Milk",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-horizon-organic-lowfat-milk-packaged.webp",
    "calories": 110,
    "sizes": [
      {
        "size": "8 fl oz",
        "serving": "8 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 12
  },
  {
    "name": "Koia® Cacao Bean Nutrition Shake",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/protein/koia-cacao-bean-nutrition-shake.webp",
    "calories": 180,
    "protein": 20,
    "sizes": [
      {
        "size": "11 fl oz",
        "serving": "11 fl oz",
        "price": "$4.25"
      }
    ],
    "sugar": 3
  },
  {
    "name": "Koia® Vanilla Bean Nutrition Shake",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/protein/koia-vanilla-bean-nutrition-shake.webp",
    "calories": 180,
    "protein": 20,
    "sizes": [
      {
        "size": "11 fl oz",
        "serving": "11 fl oz",
        "price": "$4.25"
      }
    ],
    "sugar": 3
  },
  {
    "name": "Poppi® Grape Soda",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-poppi-grape-soda-packaged.webp",
    "calories": 30,
    "sizes": [
      {
        "size": "12 fl oz",
        "serving": "12 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 5
  },
  {
    "name": "Poppi® Shirley Temple Soda",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-poppi-shirley-temple-soda-packaged.webp",
    "calories": 30,
    "sizes": [
      {
        "size": "12 fl oz",
        "serving": "12 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 5
  },
  {
    "name": "Sol-ti® GINGER SuperShot®",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-sol-ti-ginger-supershot-packaged.webp",
    "calories": 20,
    "sizes": [
      {
        "size": "2.1 fl oz",
        "serving": "1 ct",
        "price": "$4.25"
      }
    ],
    "sugar": 4
  },
  {
    "name": "Sol-ti® TURMERIC SuperShot®",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-sol-ti-turmeric-supershot-packaged.webp",
    "calories": 20,
    "sizes": [
      {
        "size": "2.1 fl oz",
        "serving": "1 ct",
        "price": "$4.25"
      }
    ],
    "sugar": 1
  },
  {
    "name": "Spindrift® Lemon Sparkling Water",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/drinks/starbucks-spindrift-lemon-sparkling-water-packaged.webp",
    "calories": 3,
    "sizes": [
      {
        "size": "12 fl oz",
        "serving": "12 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Spindrift® Raspberry Lime Sparkling Water",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-spindrift-raspberry-lime-sparkling-water-packaged.webp",
    "calories": 9,
    "sizes": [
      {
        "size": "12 fl oz",
        "serving": "12 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 1
  },
  {
    "name": "Tree Top® Organic Apple Juice – 6.75 fl oz",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-tree-top-organic-apple-juice-6-75-fl-oz-packaged.webp",
    "calories": 100,
    "sizes": [
      {
        "size": "6.75 fl oz",
        "serving": "6.75 fl oz",
        "price": "$4.25"
      }
    ],
    "sugar": 23
  },
  {
    "name": "Waiākea Hawaiian Volcanic Water",
    "category": "Bottled Drinks Caffeine",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/nutrition/starbucks-wai-kea-hawaiian-volcanic-water-packaged.webp",
    "calories": 0,
    "sizes": [
      {
        "size": "500 ml",
        "serving": "8 fl oz",
        "price": "$2.95"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Medium Roast - Pike Place Roast",
    "category": "hot drinks: coffee and espresso",
    "kind": "drink",
    "milkProfile": "splash",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-medium-roast-pike-place-roast-hot.webp",
    "calories": 5,
    "sizes": [
      {
        "size": "Short",
        "serving": "8 fl oz",
        "price": "$2.60"
      },
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$2.74"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$2.95"
      },
      {
        "size": "Venti",
        "serving": "20 fl oz",
        "price": "$3.25"
      }
    ]
  },
  {
    "name": "Dragon Drink",
    "category": "Refreshers and Energy Refreshers",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-dragon-drink-iced.webp",
    "calories": 140,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.78"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.98"
      },
      {
        "size": "Trenta",
        "serving": "30 fl oz",
        "price": "$7.48"
      }
    ]
  },
  {
    "name": "Caramel Ribbon Crunch Frappuccino",
    "category": "Frappuccino drinks",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-caramel-ribbon-crunch-frappuccino-iced.webp",
    "calories": 470,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.98"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.98"
      }
    ]
  },
  {
    "name": "Caramel Frappuccino",
    "category": "Frappuccino drinks",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-caramel-frappuccino-iced.webp",
    "calories": 380,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.98"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.98"
      }
    ]
  },
  {
    "name": "Mocha Cookie Crumble Frappuccino",
    "category": "Frappuccino drinks",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-mocha-cookie-crumble-frappuccino-iced.webp",
    "calories": 480,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$6.52"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$7.02"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$7.52"
      }
    ]
  },
  {
    "name": "Mocha Frappuccino",
    "category": "Frappuccino drinks",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-mocha-frappuccino-iced.webp",
    "calories": 370,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.75"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.25"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.75"
      }
    ]
  },
  {
    "name": "Vanilla Bean Crème Frappuccino",
    "category": "Frappuccino drinks",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-vanilla-bean-creme-frappuccino-iced.webp",
    "calories": 380,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.72"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$5.93"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.48"
      }
    ]
  },
  {
    "name": "Strawberry Crème Frappuccino",
    "category": "Frappuccino drinks",
    "kind": "drink",
    "milkProfile": "full",
    "hasWhipDefault": true,
    "image": "/uploads/starbucks/homepage/starbucks-strawberry-creme-frappuccino-iced.webp",
    "calories": 370,
    "sizes": [
      {
        "size": "Tall",
        "serving": "12 fl oz",
        "price": "$5.78"
      },
      {
        "size": "Grande",
        "serving": "16 fl oz",
        "price": "$6.48"
      },
      {
        "size": "Venti",
        "serving": "24 fl oz",
        "price": "$6.98"
      }
    ]
  },
  {
    "name": "Double-Smoked Bacon, Cheddar & Egg Sandwich",
    "category": "breakfast sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-double-smoked-bacon-cheddar-egg-sandwich-single.webp",
    "calories": 500,
    "protein": 21,
    "sizes": [
      {
        "size": "One item",
        "serving": "148 g",
        "price": "$7.02"
      }
    ],
    "sugar": 8
  },
  {
    "name": "Bacon, Gouda & Egg Sandwich",
    "category": "breakfast sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-bacon-gouda-egg-sandwich-single.webp",
    "calories": 360,
    "protein": 18,
    "sizes": [
      {
        "size": "One item",
        "serving": "120 g",
        "price": "$6.48"
      }
    ],
    "sugar": 2
  },
  {
    "name": "Sausage, Cheddar & Egg Sandwich",
    "category": "breakfast sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-sausage-cheddar-egg-sandwich-single.webp",
    "calories": 480,
    "protein": 18,
    "sizes": [
      {
        "size": "One item",
        "serving": "157 g",
        "price": "$5.39"
      }
    ],
    "sugar": 2
  },
  {
    "name": "Turkey Bacon, Cheddar & Egg White Sandwich",
    "category": "breakfast sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-turkey-bacon-cheddar-egg-white-sandwich-single.webp",
    "calories": 260,
    "protein": 17,
    "sizes": [
      {
        "size": "One item",
        "serving": "142 g",
        "price": "$5.39"
      }
    ],
    "sugar": 2
  },
  {
    "name": "Egg, Pesto & Mozzarella Sandwich",
    "category": "breakfast sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-egg-pesto-mozzarella-sandwich-single.webp",
    "calories": 390,
    "protein": 21,
    "sizes": [
      {
        "size": "One item",
        "serving": "146 g",
        "price": "$6.48"
      }
    ],
    "sugar": 1
  },
  {
    "name": "Impossible™ Breakfast Sandwich",
    "category": "breakfast sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-impossibletm-breakfast-sandwich-single.webp",
    "calories": 420,
    "protein": 21,
    "sizes": [
      {
        "size": "One item",
        "serving": "150 g",
        "price": "$7.02"
      }
    ],
    "sugar": 4
  },
  {
    "name": "Bacon, Sausage & Egg Wrap",
    "category": "breakfast wraps",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-bacon-sausage-egg-wrap-single.webp",
    "calories": 640,
    "protein": 27,
    "sizes": [
      {
        "size": "One item",
        "serving": "214 g",
        "price": "$7.57"
      }
    ],
    "sugar": 2
  },
  {
    "name": "Spinach, Feta & Egg White Wrap",
    "category": "breakfast wraps",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-spinach-feta-egg-white-wrap-single.webp",
    "calories": 290,
    "protein": 20,
    "sizes": [
      {
        "size": "One item",
        "serving": "159 g",
        "price": "$5.72"
      }
    ],
    "sugar": 5
  },
  {
    "name": "Bacon & Gruyère Egg Bites",
    "category": "egg bites and bakes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-bacon-gruyere-egg-bites-single.webp",
    "calories": 300,
    "protein": 19,
    "sizes": [
      {
        "size": "One portion",
        "serving": "130 g",
        "price": "$6.15"
      }
    ],
    "sugar": 2
  },
  {
    "name": "Egg White & Roasted Red Pepper Egg Bites",
    "category": "egg bites and bakes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-egg-white-roasted-red-pepper-egg-bites-single.webp",
    "calories": 170,
    "protein": 12,
    "sizes": [
      {
        "size": "One portion",
        "serving": "130 g",
        "price": "$6.15"
      }
    ],
    "sugar": 3
  },
  {
    "name": "Potato, Cheddar & Chive Bakes",
    "category": "egg bites and bakes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-potato-cheddar-chive-bakes-single.webp",
    "calories": 240,
    "protein": 12,
    "sizes": [
      {
        "size": "One portion",
        "serving": "130 g",
        "price": "$6.48"
      }
    ],
    "sugar": 2
  },
  {
    "name": "Rolled & Steel-Cut Oatmeal",
    "category": "oatmeal, overnight oats and yogurt",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-rolled-steel-cut-oatmeal-single.webp",
    "calories": 160,
    "protein": 5,
    "sizes": [
      {
        "size": "One portion",
        "serving": "42 g",
        "price": "$4.30"
      }
    ],
    "sugar": 0
  },
  {
    "name": "MUSH Chocolate Peanut Butter Protein Overnight Oats",
    "category": "oatmeal, overnight oats and yogurt",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-mush-chocolate-peanut-butter-protein-overnight-oats-single.webp",
    "calories": 290,
    "protein": 15,
    "sizes": [
      {
        "size": "One cup",
        "serving": "156 g",
        "price": "$4.40"
      }
    ],
    "sugar": 14
  },
  {
    "name": "Ellenos® Muesli Yogurt – No Added Sugar",
    "category": "oatmeal, overnight oats and yogurt",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-ellenos-muesli-yogurt-no-added-sugar-single.webp",
    "calories": 280,
    "protein": 18,
    "sizes": [
      {
        "size": "One cup",
        "serving": "198 g",
        "price": "$4.75"
      }
    ],
    "sugar": 10
  },
  {
    "name": "Ellenos Strawberry Shortcake Greek Yogurt",
    "category": "oatmeal, overnight oats and yogurt",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-ellenos-strawberry-shortcake-greek-yogurt-single.webp",
    "calories": 310,
    "protein": 16,
    "sizes": [
      {
        "size": "One cup",
        "serving": "198 g",
        "price": "$4.75"
      }
    ],
    "sugar": 29
  },
  {
    "name": "Ellenos Muesli Yogurt",
    "category": "oatmeal, overnight oats and yogurt",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-ellenos-muesli-yogurt-single.webp",
    "calories": 340,
    "protein": 19,
    "sizes": [
      {
        "size": "One cup",
        "serving": "198 g",
        "price": "$5.25"
      }
    ],
    "sugar": 28
  },
  {
    "name": "Crispy Grilled Cheese on Sourdough",
    "category": "lunch sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-crispy-grilled-cheese-on-sourdough-single.webp",
    "calories": 520,
    "protein": 21,
    "sizes": [
      {
        "size": "One item",
        "serving": "143 g",
        "price": "$7.45"
      }
    ],
    "sugar": 1
  },
  {
    "name": "Ham & Swiss on Baguette",
    "category": "lunch sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-ham-swiss-on-baguette-single.webp",
    "calories": 510,
    "protein": 25,
    "sizes": [
      {
        "size": "One item",
        "serving": "176 g",
        "price": "$7.85"
      }
    ],
    "sugar": 1
  },
  {
    "name": "Tomato & Mozzarella on Focaccia",
    "category": "lunch sandwiches",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/homepage/starbucks-tomato-mozzarella-on-focaccia-single.webp",
    "calories": 360,
    "protein": 15,
    "sizes": [
      {
        "size": "One item",
        "serving": "153 g",
        "price": "$6.95"
      }
    ],
    "sugar": 2
  },
  {
    "name": "Chicken Bacon Protein Pocket",
    "category": "savory pockets",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-chicken-bacon-protein-pocket-single.webp",
    "calories": 310,
    "protein": 20,
    "sizes": [
      {
        "size": "One item",
        "serving": "124 g",
        "price": "$5.40"
      }
    ],
    "sugar": 3
  },
  {
    "name": "Spicy Falafel Pocket",
    "category": "savory pockets",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-spicy-falafel-pocket-single.webp",
    "calories": 230,
    "protein": 8,
    "sizes": [
      {
        "size": "One item",
        "serving": "94 g",
        "price": "$4.40"
      }
    ],
    "sugar": 4
  },
  {
    "name": "Jalapeño Chicken Pocket",
    "category": "savory pockets",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-jalapeno-chicken-pocket-single.webp",
    "calories": 200,
    "protein": 11,
    "sizes": [
      {
        "size": "One item",
        "serving": "84 g",
        "price": "$4.40"
      }
    ],
    "sugar": 3
  },
  {
    "name": "Apples & Cheese Trio Protein Box",
    "category": "protein boxes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-apples-cheese-trio-protein-box-single.webp",
    "calories": 470,
    "protein": 22,
    "sizes": [
      {
        "size": "One box",
        "serving": "225 g",
        "price": "$6.95"
      }
    ],
    "sugar": 15
  },
  {
    "name": "Cheese Trio Protein Box",
    "category": "protein boxes",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-cheese-trio-protein-box-single.webp",
    "calories": 520,
    "protein": 20,
    "sizes": [
      {
        "size": "One box",
        "serving": "135 g",
        "price": "$7.95"
      }
    ],
    "sugar": 40
  },
  {
    "name": "Floura Blueberry Matcha Fiber Bar",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-floura-blueberry-matcha-fiber-bar-single.webp",
    "calories": 160,
    "sizes": [
      {
        "size": "One bar",
        "serving": "45 g",
        "price": "$3.40"
      }
    ],
    "sugar": 7
  },
  {
    "name": "CirC Peanut Chocolate Chip Protein Bites",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-circ-peanut-chocolate-chip-protein-bites-single.webp",
    "calories": 210,
    "sizes": [
      {
        "size": "One pack",
        "serving": "50 g",
        "price": "$3.40"
      }
    ],
    "sugar": 13
  },
  {
    "name": "Perfect Bar® – Dark Chocolate Chip Peanut Butter",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-perfect-bar-dark-chocolate-chip-peanut-butter-single.webp",
    "calories": 330,
    "sizes": [
      {
        "size": "One bar",
        "serving": "65 g",
        "price": "$4.60"
      }
    ],
    "sugar": 18
  },
  {
    "name": "Perfect Bar® Peanut Butter",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-perfect-bar-peanut-butter-single.webp",
    "calories": 340,
    "sizes": [
      {
        "size": "One bar",
        "serving": "71 g",
        "price": "$4.60"
      }
    ],
    "sugar": 19
  },
  {
    "name": "KIND® Salted Caramel & Dark Chocolate Nut Bar",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-kind-salted-caramel-dark-chocolate-nut-bar-single.webp",
    "calories": 200,
    "sizes": [
      {
        "size": "One bar",
        "serving": "40 g",
        "price": "$2.40"
      }
    ],
    "sugar": 5
  },
  {
    "name": "All In™ Madagascar Vanilla, Honey & Almonds Bar",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-all-intm-madagascar-vanilla-honey-almonds-bar-single.webp",
    "calories": 170,
    "sizes": [
      {
        "size": "One bar",
        "serving": "40 g",
        "price": "$2.25"
      }
    ],
    "sugar": 6
  },
  {
    "name": "KIND - Almond Coconut Cashew Chai",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-kind-almond-coconut-cashew-chai-single.webp",
    "calories": 200,
    "sizes": [
      {
        "size": "One bar",
        "serving": "40 g",
        "price": "$2.65"
      }
    ],
    "sugar": 8
  },
  {
    "name": "That's It® – Apple + Mango Bar",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-that-s-it-apple-mango-bar-single.webp",
    "calories": 100,
    "sizes": [
      {
        "size": "One bar",
        "serving": "35 g",
        "price": "$2.45"
      }
    ],
    "sugar": 23
  },
  {
    "name": "That's It® – Apple + Blueberry Bar",
    "category": "protein and snack bars",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-that-s-it-apple-blueberry-bar-single.webp",
    "calories": 100,
    "sizes": [
      {
        "size": "One bar",
        "serving": "35 g",
        "price": "$2.45"
      }
    ],
    "sugar": 19
  },
  {
    "name": "Olli Genoa Salami & Fontina Cheese Snack Tray",
    "category": "savory snacks and popcorn",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-olli-genoa-salami-fontina-cheese-snack-tray-single.webp",
    "calories": 210,
    "sizes": [
      {
        "size": "One pack",
        "serving": "56.7 g",
        "price": "$7.45"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Chomps® Original Beef Stick",
    "category": "savory snacks and popcorn",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-chomps-original-beef-stick-single.webp",
    "calories": 100,
    "sizes": [
      {
        "size": "One stick",
        "serving": "32 g",
        "price": "$2.45"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Siete Sea Salt Kettle Cooked Potato Chips",
    "category": "savory snacks and popcorn",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-siete-sea-salt-kettle-cooked-potato-chips-single.webp",
    "calories": 210,
    "sizes": [
      {
        "size": "One pack",
        "serving": "42.5 g",
        "price": "$3.45"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Country Archer™ – Hickory Smoke Turkey Jerky",
    "category": "savory snacks and popcorn",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-country-archertm-hickory-smoke-turkey-jerky-single.webp",
    "calories": 70,
    "sizes": [
      {
        "size": "One pack",
        "serving": "28 g",
        "price": "$5.95"
      }
    ],
    "sugar": 4
  },
  {
    "name": "Khloud™ White Cheddar Protein Popcorn",
    "category": "savory snacks and popcorn",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-khloudtm-white-cheddar-protein-popcorn-single.webp",
    "calories": 160,
    "sizes": [
      {
        "size": "One pack",
        "serving": "30 g",
        "price": "$3.45"
      }
    ],
    "sugar": 2
  },
  {
    "name": "Khloud™ Sweet & Salty Kettle Corn Protein Popcorn",
    "category": "savory snacks and popcorn",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-khloudtm-sweet-salty-kettle-corn-protein-popcorn-single.webp",
    "calories": 150,
    "sizes": [
      {
        "size": "One pack",
        "serving": "30 g",
        "price": "$3.45"
      }
    ],
    "sugar": 5
  },
  {
    "name": "Madeleines",
    "category": "sweet snacks, cheese and fruit",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-madeleines-single.webp",
    "calories": 220,
    "sizes": [
      {
        "size": "One pack",
        "serving": "51 g",
        "price": "$2.45"
      }
    ],
    "sugar": 17
  },
  {
    "name": "Marshmallow Dream Bar",
    "category": "sweet snacks, cheese and fruit",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-marshmallow-dream-bar-single.webp",
    "calories": 230,
    "sizes": [
      {
        "size": "One item",
        "serving": "60 g",
        "price": "$3.45"
      }
    ],
    "sugar": 24
  },
  {
    "name": "Vanilla Biscotti with Almonds",
    "category": "sweet snacks, cheese and fruit",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-vanilla-biscotti-with-almonds-single.webp",
    "calories": 200,
    "sizes": [
      {
        "size": "One item",
        "serving": "42 g",
        "price": "$1.95"
      }
    ],
    "sugar": 10
  },
  {
    "name": "SkinnyDipped Coconut Almond Bite",
    "category": "sweet snacks, cheese and fruit",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-skinnydipped-coconut-almond-bite-single.webp",
    "calories": 80,
    "sizes": [
      {
        "size": "One bite",
        "serving": "15 g",
        "price": "$2.95"
      }
    ],
    "sugar": 3
  },
  {
    "name": "SkinnyDipped Dark Chocolate Cocoa Almonds",
    "category": "sweet snacks, cheese and fruit",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-skinnydipped-dark-chocolate-cocoa-almonds-single.webp",
    "calories": 170,
    "sizes": [
      {
        "size": "One pack",
        "serving": "28 g",
        "price": "$3.95"
      }
    ],
    "sugar": 5
  },
  {
    "name": "SkinnyDipped Lemon Bliss Almonds",
    "category": "sweet snacks, cheese and fruit",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-skinnydipped-lemon-bliss-almonds-single.webp",
    "calories": 170,
    "sizes": [
      {
        "size": "One pack",
        "serving": "28 g",
        "price": "$3.95"
      }
    ],
    "sugar": 6
  },
  {
    "name": "Organic Valley Stringles® Mozzarella String Cheese",
    "category": "sweet snacks, cheese and fruit",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-organic-valley-stringles-mozzarella-string-cheese-single.webp",
    "calories": 80,
    "sizes": [
      {
        "size": "One stick",
        "serving": "28 g",
        "price": "$2.25"
      }
    ],
    "sugar": 0
  },
  {
    "name": "Peter Rabbit™ Organics Strawberry Banana",
    "category": "sweet snacks, cheese and fruit",
    "kind": "food",
    "milkProfile": "none",
    "hasWhipDefault": false,
    "image": "/uploads/starbucks/food/starbucks-peter-rabbittm-organics-strawberry-banana-single.webp",
    "calories": 80,
    "sizes": [
      {
        "size": "One pouch",
        "serving": "113 g",
        "price": "$2.25"
      }
    ],
    "sugar": 17
  }
];
