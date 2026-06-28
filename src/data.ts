import { Product, Order, Invoice, User } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  // Indian Classics
  {
    id: 'prod-cls-1',
    name: 'Bittermelon Indian',
    category: 'Indian Classics',
    packSize: '25 LB Case',
    casePrice: 38.00,
    stock: 22,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/54/Momordica_charantia_003.JPG',
    description: 'Fresh Indian bitter melon (karela), firm and dark green. Perfect for stir-fries, curries, and traditional stuffed preparations.'
  },
  {
    id: 'prod-cls-2',
    name: 'Long Green Chili',
    category: 'Indian Classics',
    packSize: '20 LB Case',
    casePrice: 32.00,
    stock: 35,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/29/Anaheim_Chili_Peppers.jpg',
    description: 'Medium-heat long green chilies ideal for Indian cooking. Popular for pickling, tempering, and as a key ingredient in chutneys.'
  },
  {
    id: 'prod-cls-3',
    name: 'Thai Green Chili',
    category: 'Indian Classics',
    packSize: '10 LB Case',
    casePrice: 24.00,
    isNew: true,
    stock: 1,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/32/Thai_peppers.jpg',
    description: 'Small, fiery Thai green chilies with intense heat. Essential for Thai curries, sambals, and spicy condiments.'
  },
  {
    id: 'prod-cls-4',
    name: 'Okra Fresh',
    category: 'Indian Classics',
    packSize: '25 LB Case',
    casePrice: 36.00,
    stock: 18,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/81/Okra_-_Abelmoschus_esculentus_%28Vendakka-ml%29.jpg',
    description: 'Tender fresh-cut okra (bhindi). Ideal for bhindi masala, sambar, gumbo, and stir-fries. Sourced from premium Texas growers.'
  },
  {
    id: 'prod-cls-5',
    name: 'Tindora (Ivy Gourd)',
    category: 'Indian Classics',
    packSize: '25 LB Case',
    casePrice: 45.00,
    stock: 14,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Coccinia_grandis%2C_the_ivy_gourd%2C_also_known_as_scarlet_gourd%2C_tindora_and_kowai_fruit.jpg',
    description: 'Small, crisp ivy gourds with a mild flavor. A South Indian staple — sauté with mustard seeds and curry leaves for a classic preparation.'
  },
  {
    id: 'prod-cls-6',
    name: 'Guvar Beans (Cluster Beans)',
    category: 'Indian Classics',
    packSize: '10 LB Case',
    casePrice: 28.00,
    stock: 9,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Gavaar_%28Marathi-_%E0%A4%97%E0%A4%B5%E0%A4%BE%E0%A4%B0%29_%284663162909%29.jpg',
    description: 'Fresh cluster beans (guar phali) with a slightly bitter edge. A popular Rajasthani and Gujarati vegetable, great in dry sabzis.'
  },
  {
    id: 'prod-cls-7',
    name: 'Chinese Okra (Ridge Gourd)',
    category: 'Indian Classics',
    packSize: '25 LB Case',
    casePrice: 42.00,
    stock: 20,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Luffa_acutangula_vegetable_019.jpg',
    description: 'Long ridge gourd (turai/luffa) with tender flesh. Absorbs spices beautifully in curries and pairs well with dal.'
  },

  // Essentials
  {
    id: 'prod-ess-1',
    name: 'Green Mango',
    category: 'Essentials',
    packSize: '20 LB Case',
    casePrice: 35.00,
    stock: 27,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/03/Thai_green_%28unripe%29_mango.jpg',
    description: 'Firm, tart green mangoes perfect for pickles, chutneys, raw mango salads, and the classic aam panna drink.'
  },
  {
    id: 'prod-ess-2',
    name: 'Dry Coconut (Kopra)',
    category: 'Essentials',
    packSize: '50 Count Case',
    casePrice: 55.00,
    stock: 12,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/7a/Dry_coconut.jpeg',
    description: 'Whole dried coconuts with rich dense flesh. Used for coconut milk extraction and grated coconut for South Indian chutneys and curries.'
  },
  {
    id: 'prod-ess-3',
    name: 'Banana Flower',
    category: 'Essentials',
    packSize: '10 Count Case',
    casePrice: 32.00,
    isNew: true,
    stock: 1,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/de/Mocha_%28Bengali%29-Banana_flower.jpg',
    description: 'Fresh banana blossoms (mocha). A prized ingredient in South and Southeast Asian cooking — used in kootu, stir-fries, and vegan pulled preparations.'
  },
  {
    id: 'prod-ess-4',
    name: 'Yuca (Cassava Root)',
    category: 'Essentials',
    packSize: '50 LB Case',
    casePrice: 28.00,
    stock: 40,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Yuca_or_cassava_%28tapioca%2C_maniok%2C_yucca%29.JPG',
    description: 'Large starchy cassava roots with a firm white interior. Popular for frying, boiling, and tapioca-based dishes across South Asian and Latin cuisines.'
  },
  {
    id: 'prod-ess-5',
    name: 'Snake Gourd',
    category: 'Essentials',
    packSize: '30 LB Case',
    casePrice: 48.00,
    stock: 8,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Snake_Gourd_-_%E0%B4%AA%E0%B4%9F%E0%B4%B5%E0%B4%B2%E0%B4%99%E0%B5%8D%E0%B4%99.JPG',
    description: 'Long pale snake gourds (padwal) with a mild, refreshing flavor. Classic in Kerala sadya, Andhra kootu, and light vegetable curries.'
  },
  {
    id: 'prod-ess-6',
    name: 'Taro Root (Arbi)',
    category: 'Essentials',
    packSize: '50 LB Case',
    casePrice: 40.00,
    stock: 33,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Taro_corms.JPG',
    description: 'Brown-skinned taro corms with purple-speckled white flesh. Ideal for arbi masala, fried taro chips, and coconut-based curries.'
  },

  // Specialty
  {
    id: 'prod-spc-1',
    name: 'Drumstick (Moringa Pods)',
    category: 'Specialty',
    packSize: '20 LB Case',
    casePrice: 52.00,
    stock: 11,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/81/Moringa_oleifera_drumstick_pods.JPG',
    description: 'Fresh moringa pods (sahjan) packed with nutrients. The flavor-building backbone of sambar and rasam; excellent in coconut milk curries.'
  },
  {
    id: 'prod-spc-2',
    name: 'Parval (Pointed Gourd)',
    category: 'Specialty',
    packSize: '20 LB Case',
    casePrice: 44.00,
    stock: 1,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Pointed_gourds_of_Hooghly.jpg',
    description: 'Striped pointed gourds (parwal) with a delicate, slightly sweet flavor. A Bengali and UP cuisine staple — stuffed, curried, or stir-fried.'
  },
  {
    id: 'prod-spc-3',
    name: 'Turmeric Yellow Fresh',
    category: 'Specialty',
    packSize: '20 LB Case',
    casePrice: 58.00,
    priceDropped: true,
    previousPrice: 68.00,
    stock: 1,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/dc/Turmeric.JPG',
    description: 'Vibrant fresh turmeric rhizomes with higher curcumin content than dried powder. Exceptional for golden milk, fresh pickles, and gourmet spice blends.'
  },
  {
    id: 'prod-spc-4',
    name: 'Ratalu (Purple Yam)',
    category: 'Specialty',
    packSize: '30 LB Case',
    casePrice: 42.00,
    stock: 1,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Dioscorea_alata_-_Purple_yam_tuber_-_Mindanao%2C_Philippines.jpg',
    description: 'Deep purple yam with a naturally sweet, nutty flavor. Used in traditional halwa, chaat, and as a striking addition to any root vegetable medley.'
  },
  {
    id: 'prod-spc-5',
    name: 'Fava Beans Fresh',
    category: 'Specialty',
    packSize: '25 LB Case',
    casePrice: 38.00,
    backInStock: true,
    stock: 16,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/74/Fava_beans_1.jpg',
    description: 'Fresh in-pod fava beans (sem). Rich in protein and fiber. Popular in Mediterranean mezze, Egyptian ful medames, and Indian val curry.'
  },
  {
    id: 'prod-spc-6',
    name: 'Valor Flat Beans',
    category: 'Specialty',
    packSize: '20 LB Case',
    casePrice: 36.00,
    stock: 24,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3f/Indian_Broad_Beans_%285194455274%29.jpg',
    description: 'Broad flat valor beans with a creamy texture and mild flavor. A winter Gujarati favorite — slow-cooked with jaggery, tamarind, and spices.'
  },

  // American Produce
  {
    id: 'prod-ame-1',
    name: 'Roma Tomatoes',
    category: 'American Produce',
    packSize: '25 LB Case',
    casePrice: 22.00,
    stock: 50,
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&auto=format&fit=crop&q=60',
    description: 'Firm, meaty Roma tomatoes with a low moisture content. Preferred for cooking — ideal for purees, sauces, curries, and roasting.'
  },
  {
    id: 'prod-ame-2',
    name: 'Yellow Onions',
    category: 'American Produce',
    packSize: '50 LB Case',
    casePrice: 24.00,
    stock: 45,
    imageUrl: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=500&auto=format&fit=crop&q=60',
    description: 'Standard 3" yellow onions, the workhorse of the kitchen. Consistent quality sourced from Texas Valley growers for all savory preparations.'
  },
  {
    id: 'prod-ame-3',
    name: 'Russet Potatoes',
    category: 'American Produce',
    packSize: '50 LB Case',
    casePrice: 20.00,
    stock: 48,
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&auto=format&fit=crop&q=60',
    description: 'Large high-starch russet potatoes ideal for aloo curries, frying, roasting, and mashing. Packed from Idaho and Colorado farms.'
  },
  {
    id: 'prod-ame-4',
    name: 'Broccoli Crown',
    category: 'American Produce',
    packSize: '20 LB Case',
    casePrice: 26.00,
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500&auto=format&fit=crop&q=60',
    description: 'Fresh broccoli crowns trimmed for maximum usable yield. Deep green tight florets ideal for stir-fries, Indo-Chinese preparations, and steaming.'
  },
  {
    id: 'prod-ame-5',
    name: 'White Button Mushrooms',
    category: 'American Produce',
    packSize: '10 LB Case',
    casePrice: 28.00,
    stock: 20,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Agaricus_bisporus_mushroom.jpg',
    description: 'Farm-fresh whole white button mushrooms. Versatile for mushroom matar, stir-fries, soups, and grilling applications.'
  },

  // Garlic & Ginger
  {
    id: 'prod-gg-1',
    name: 'Fresh Ginger Root',
    category: 'Garlic & Ginger',
    packSize: '30 LB Case',
    casePrice: 46.00,
    stock: 28,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Fresh_ginger.jpg',
    description: 'Plump aromatic fresh ginger with high oil content. The foundation of countless Indian, Southeast Asian, and East Asian dishes — curry paste essential.'
  },
  {
    id: 'prod-gg-2',
    name: 'Fresh Garlic Loose',
    category: 'Garlic & Ginger',
    packSize: '30 LB Case',
    casePrice: 52.00,
    stock: 32,
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9a/Garlic_bulbs_and_cloves.jpg',
    description: 'Premium whole garlic bulbs, firm and pungent. Select grade with full tight cloves and minimal waste — used in every cuisine we serve.'
  },
];

export const INITIAL_CUSTOMERS: User[] = [
  {
    id: 'cust-1',
    email: 'buyer@pestlefoods.com',
    role: 'buyer',
    businessName: 'The Pecan Street Bistro',
    accountBalance: 1240.50,
    creditLimit: 5000.00,
    pastDue: true,
    pastDueAmount: 340.50,
    pastDueDays: 14
  },
  {
    id: 'cust-2',
    email: 'bistro@alamocafe.com',
    role: 'buyer',
    businessName: 'Alamo Brews & Bakery',
    accountBalance: 450.00,
    creditLimit: 3000.00,
    pastDue: false,
    pastDueAmount: 0,
    pastDueDays: 0
  },
  {
    id: 'cust-admin',
    email: 'admin@pestlefoods.com',
    role: 'admin',
    businessName: 'Pestle Foods HQ'
  },
  {
    id: 'cust-driver',
    email: 'driver@pestlefoods.com',
    role: 'driver',
    businessName: 'Pestle Foods'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'order-101',
    orderNumber: 'PF-ORDER-9428',
    createdDate: '2026-06-11T14:32:00.000Z',
    items: [
      {
        productId: 'prod-cls-1',
        name: 'Bittermelon Indian',
        category: 'Indian Classics',
        quantity: 4,
        price: 38.00,
        packSize: '25 LB Case'
      },
      {
        productId: 'prod-gg-1',
        name: 'Fresh Ginger Root',
        category: 'Garlic & Ginger',
        quantity: 3,
        price: 46.00,
        packSize: '30 LB Case'
      },
      {
        productId: 'prod-ame-2',
        name: 'Yellow Onions',
        category: 'American Produce',
        quantity: 4,
        price: 24.00,
        packSize: '50 LB Case'
      }
    ],
    status: 'delivered',
    total: 386.00,
    customerName: 'Sanjay Kumar',
    businessName: 'The Pecan Street Bistro'
  },
  {
    id: 'order-102',
    orderNumber: 'PF-ORDER-9481',
    createdDate: '2026-06-18T09:15:00.000Z',
    items: [
      {
        productId: 'prod-ame-1',
        name: 'Roma Tomatoes',
        category: 'American Produce',
        quantity: 6,
        price: 22.00,
        packSize: '25 LB Case'
      },
      {
        productId: 'prod-ame-3',
        name: 'Russet Potatoes',
        category: 'American Produce',
        quantity: 5,
        price: 20.00,
        packSize: '50 LB Case'
      },
      {
        productId: 'prod-cls-4',
        name: 'Okra Fresh',
        category: 'Indian Classics',
        quantity: 4,
        price: 36.00,
        packSize: '25 LB Case'
      }
    ],
    status: 'shipped',
    total: 376.00,
    customerName: 'Sanjay Kumar',
    businessName: 'The Pecan Street Bistro'
  },
  {
    id: 'order-103',
    orderNumber: 'PF-ORDER-9512',
    createdDate: '2026-06-24T16:45:00.000Z',
    items: [
      {
        productId: 'prod-ess-6',
        name: 'Taro Root (Arbi)',
        category: 'Essentials',
        quantity: 3,
        price: 40.00,
        packSize: '50 LB Case'
      },
      {
        productId: 'prod-spc-1',
        name: 'Drumstick (Moringa Pods)',
        category: 'Specialty',
        quantity: 2,
        price: 52.00,
        packSize: '20 LB Case'
      },
      {
        productId: 'prod-gg-2',
        name: 'Fresh Garlic Loose',
        category: 'Garlic & Ginger',
        quantity: 2,
        price: 52.00,
        packSize: '30 LB Case'
      }
    ],
    status: 'pending',
    total: 328.00,
    customerName: 'Sanjay Kumar',
    businessName: 'The Pecan Street Bistro'
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-201',
    invoiceNumber: 'PF-INV-2104',
    createdDate: '2026-06-11T15:00:00.000Z',
    dueDate: '2026-06-25T15:00:00.000Z',
    amount: 386.00,
    status: 'paid',
    orderNumber: 'PF-ORDER-9428',
    paidDate: '2026-06-14T10:11:00.000Z'
  },
  {
    id: 'inv-202',
    invoiceNumber: 'PF-INV-2148',
    createdDate: '2026-06-18T10:00:00.000Z',
    dueDate: '2026-07-02T10:00:00.000Z',
    amount: 376.00,
    status: 'unpaid',
    orderNumber: 'PF-ORDER-9481'
  },
  {
    id: 'inv-203',
    invoiceNumber: 'PF-INV-2091',
    createdDate: '2026-05-28T08:30:00.000Z',
    dueDate: '2026-06-11T08:30:00.000Z',
    amount: 340.50,
    status: 'past_due',
    orderNumber: 'PF-ORDER-9241'
  }
];
