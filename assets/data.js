/* ============================================================
   RETAC El Arish — Menu data (data.js)
   ------------------------------------------------------------
   All item names and prices transcribed exactly from
   Retac-Menu.pdf (9 pages). Prices in Egyptian pounds (EGP).
   Item shape: [nameEn, price | [smallPrice, largePrice],
                nameAr, descEn, descAr, imageKey, badge?]
   badge: "seafood" | "spicy" | "chef" | "special"
   ============================================================ */

var STR = {
  ar: {
    kicker: "منتجع على شاطئ البحر المتوسط",
    name: "ريتاك العريش",
    bio: "كل ما يحتاجه نزيلنا في مكان واحد: المنيو، الحجز، والتواصل معنا.",
    menuKicker: "المطعم",
    menu: "منيو المطعم", menuSub: "المقبلات، الأطباق الرئيسية، الحلويات والمشروبات",
    tv: "قائمة قنوات التلفزيون", tvSub: "كل القنوات وأرقامها في الغرف",
    tvTitle: "قائمة قنوات التلفزيون",
    tvTagline: "أرقام القنوات المتاحة في غرف ريتاك العريش",
    tvSearchPh: "ابحث برقم القناة أو اسمها…",
    tvEmpty: "لا توجد قناة مطابقة لبحثك. جرّب رقمًا أو اسمًا آخر.",
    tvAll: "الكل",
    book: "الحجز والموقع الرسمي", whatsapp: "واتساب", call: "اتصل بنا",
    email: "البريد الإلكتروني للحجز", location: "الموقع على الخريطة", locationSub: "العريش، شمال سيناء",
    footer: "أهلاً وسهلاً بكم في ريتاك العريش",
    back: "رجوع",
    menuTitle: "منيو المطعم",
    menuTagline: "مطعم ريتاك العريش — أطباق شرقية وبحرية على شاطئ المتوسط",
    menuBio: "الأسعار بالجنيه المصري",
    waContact: "للتواصل واتساب",
    searchPh: "ابحث عن طبق أو مشروب…",
    catsTitle: "أقسام المنيو", catsSub: "اختر قسمًا لعرض أصنافه فقط",
    allCats: "كل الأقسام", searchResults: "نتائج البحث",
    empty: "لا توجد نتائج مطابقة لبحثك. جرّب كلمة أخرى.",
    menuFoot: "لطلبات خدمة الغرف والاستفسارات اتصل بنا أو راسلنا واتساب",
    currency: "ج.م", small: "صغير", large: "كبير",
    items: "صنف",
    add: "أضف للشيك", added: "تمت الإضافة إلى الشيك",
    cart: "الشيك", cartEmpty: "الشيك فارغ — أضف أصنافًا من المنيو وسيظهر حسابك هنا بالأسعار والإجمالي.",
    billHint: "أصنافك وأسعارها وإجمالي حسابك",
    billItem: "الصنف", billLineTotal: "القيمة",
    billItems: "عدد الأصناف",
    billIncludes: "الأسعار تشمل قيمة الخدمة وجميع الضرائب والرسوم المقررة",
    total: "إجمالي الشيك", sendOrder: "إرسال الشيك واتساب",
    guestName: "الاسم (اختياري)", roomNo: "رقم الغرفة (اختياري)",
    size: "الحجم", qty: "الكمية",
    clearCart: "إفراغ الشيك", close: "إغلاق",
    badges: { seafood: "بحري", spicy: "حار", chef: "اختيار الشيف", special: "مميز" }
  },
  en: {
    kicker: "A Mediterranean Seaside Resort",
    name: "RETAC El Arish",
    bio: "Everything our guests need in one place: the menu, booking, and how to reach us.",
    menuKicker: "THE RESTAURANT",
    menu: "Restaurant Menu", menuSub: "Appetizers, main course, desserts & drinks",
    tv: "TV Channel List", tvSub: "All channels and their numbers in your room",
    tvTitle: "TV Channel List",
    tvTagline: "Channel numbers available in RETAC El Arish rooms",
    tvSearchPh: "Search by channel number or name…",
    tvEmpty: "No channel matches your search. Try another number or name.",
    tvAll: "All",
    book: "Book / Official Website", whatsapp: "WhatsApp", call: "Call Us",
    email: "Reservations Email", location: "Find Us on the Map", locationSub: "El Arish, North Sinai",
    footer: "Welcome to RETAC El Arish Resort",
    back: "Back",
    menuTitle: "Restaurant Menu",
    menuTagline: "RETAC El Arish restaurant — oriental & seafood dishes by the Mediterranean",
    menuBio: "Prices in Egyptian pounds",
    waContact: "WhatsApp us",
    searchPh: "Search for a dish or drink…",
    catsTitle: "Menu Categories", catsSub: "Choose a category to see only its items",
    allCats: "All categories", searchResults: "Search results",
    empty: "No matches for your search. Try another word.",
    menuFoot: "For room service and enquiries, call us or message us on WhatsApp",
    currency: "EGP", small: "S", large: "L",
    items: "items",
    add: "Add to bill", added: "Added to your bill",
    cart: "Your Bill", cartEmpty: "Your bill is empty — add items from the menu and your itemised bill will appear here.",
    billHint: "Your items, prices and total",
    billItem: "Item", billLineTotal: "Amount",
    billItems: "Items",
    billIncludes: "Prices include service charge and all applicable taxes",
    total: "Bill total", sendOrder: "Send bill on WhatsApp",
    guestName: "Name (optional)", roomNo: "Room number (optional)",
    size: "Size", qty: "Quantity",
    clearCart: "Clear bill", close: "Close",
    badges: { seafood: "Seafood", spicy: "Spicy", chef: "Chef's pick", special: "Special" }
  }
};

var MENU = [
  { id: "appetizers", ar: "المقبلات والسلطات", en: "Appetizers & Salads", items: [
    ["Tahini Salad", "75.00", "سلطة طحينة", "Classic tahini salad served as a starter.", "سلطة طحينة شرقية تُقدَّم كمقبلات.", "tahini"],
    ["Baba Ghanoush", "75.00", "سلطة بابا غنوج", "Smoky eggplant dip, an oriental classic.", "بابا غنوج بطعم الشواء، من كلاسيكيات المقبلات الشرقية.", "babaghanoush"],
    ["Mutabbal", "75.00", "سلطة متبل", "Creamy eggplant mutabbal, served chilled.", "متبل باذنجان كريمي يُقدَّم باردًا.", "mutabbal"],
    ["Fattoush", "75.00", "سلطة فتوش", "Fresh chopped salad with toasted bread.", "سلطة خضار طازجة مع الخبز المحمص.", "fattoush"],
    ["Tabbouleh", "75.00", "سلطة تبولة", "Parsley and bulgur salad, Levantine style.", "سلطة بقدونس وبرغل على الطريقة الشامية.", "tabbouleh"],
    ["Baladi Salad", "75.00", "سلطة بلدي", "Egyptian-style fresh vegetable salad.", "سلطة خضار طازجة على الطريقة المصرية.", "baladi"],
    ["Greek Style Salad", "100.00", "سلطة على الطريقة اليونانية", "Greek-style salad with feta and olives.", "سلطة على الطريقة اليونانية بالجبن والزيتون.", "greeksalad"],
    ["Chef Salad", "235.00", "سلطة الشيف", "The chef's generous mixed salad.", "سلطة الشيف المشكلة الغنية.", "chefsalad", "chef"],
    ["Caesar Salad", "150.00", "سلطة السيزر", "The classic Caesar salad.", "سلطة السيزر الكلاسيكية.", "caesarsalad"]
  ]},
  { id: "soup", ar: "الحساء", en: "Soup", items: [
    ["Lentil Soup", "75.00", "شوربة العدس", "Served with toasted bread cubes and lemon.", "تقدم مع مكعبات الخبز المحمص والليمون.", "lentilsoup"],
    ["Tomato Soup", "75.00", "شوربة الطماطم", "Prepared with cream, spices and toasted bread cubes.", "تحضر بالكريمة والتوابل ومكعبات الخبز المحمص.", "tomatosoup"],
    ["Cream of Chicken Soup", "75.00", "شوربة الدجاج بالكريمة", "Served with chicken pieces.", "تقدم مع قطع الدجاج.", "chickensoup"],
    ["Seafood Soup", "220.00", "شوربة فواكه البحر", "Served with calamari, shrimp and fish pieces.", "تقدم مع الكاليماري والجمبري وقطع السمك.", "seafoodsoup", "seafood"],
    ["Bird Tongue Soup", "75.00", "شوربة لسان العصفور", "In the Egyptian style.", "على الطريقة المصرية.", "orzosoup"]
  ]},
  { id: "main", ar: "الأطباق الرئيسية", en: "Main Course", items: [
    ["Shrimp", "850.00", "جمبري", "Fresh shrimp, prepared to order.", "جمبري طازج يُحضَّر عند الطلب.", "shrimp", "seafood"],
    ["Mullet Fish", "450.00", "سمك بوري", "Whole mullet fish, Mediterranean style.", "سمك بوري كامل على طريقة البحر المتوسط.", "wholefish", "seafood"],
    ["Assorted Seafood", "800.00", "مأكولات بحرية متنوعة", "A generous assortment of seafood.", "تشكيلة غنية من المأكولات البحرية.", "seafoodplatter", "seafood"],
    ["Special Seafood", "1200.00", "مأكولات بحرية خاصة", "Our special seafood selection.", "تشكيلة المأكولات البحرية الخاصة بالمنتجع.", "specialseafood", "special"],
    ["Sea Bream", "800.00", "سمك دنيس", "Whole sea bream, grilled to perfection.", "سمك دنيس كامل مشوي بإتقان.", "seabream", "seafood"],
    ["Fish Fillet", "450.00", "سمك فيليه", "Tender fish fillet plate.", "طبق فيليه سمك طري.", "fishfillet", "seafood"],
    ["Chicken Piccata", "450.00", "دجاج بيكاتا", "Chicken piccata in a creamy sauce.", "دجاج بيكاتا بصوص كريمي.", "creamychicken"],
    ["Chicken Cordon Bleu", "550.00", "دجاج كوردون بلو", "Breaded chicken cordon bleu.", "دجاج كوردون بلو مقرمش.", "cordonbleu"],
    ["Shish Tawook", "450.00", "شيش طاووك", "Char-grilled marinated chicken skewers.", "أسياخ دجاج متبلة مشوية على الفحم.", "shishtawook"],
    ["Grilled Chicken", "450.00", "دجاج مشوية", "Grilled chicken, served hot.", "دجاج مشوية تُقدَّم ساخنة.", "grilledchicken"],
    ["Chicken Pane", "450.00", "دجاج بانية", "Crispy breaded chicken pane.", "دجاج بانية مقرمش.", "breadedchicken"],
    ["Topkapi", "450.00", "توب كابي", "Topkapi chicken, a house favourite.", "دجاج توب كابي، من أطباقنا المفضلة.", "topkapi"],
    ["Mixed Grill", "750.00", "مشويات مشكلة", "A mixed grill platter for meat lovers.", "طبق مشويات مشكلة لعشاق اللحوم.", "mixedgrill", "chef"],
    ["Beef Steak", "600.00", "لحم بقري استيك", "Grilled beef steak plate.", "طبق استيك لحم بقري مشوي.", "steak"],
    ["Shish and Kofta", "500.00", "شيش وكفتة", "Shish kebab with kofta.", "شيش مع كفتة مشوية.", "shishkofta"],
    ["Kofta", "475.00", "كفتة", "Grilled kofta, oriental style.", "كفتة مشوية على الطريقة الشرقية.", "kofta"]
  ]},
  { id: "pasta", ar: "المكرونات", en: "Pasta", items: [
    ["Spaghetti Bolognese", "160.00", "اسباجتي بولونيز", "Spaghetti with bolognese sauce.", "اسباجتي بصوص البولونيز.", "bolognese"],
    ["Penne Arrabbiata", "80.00", "بينا ارابياتا", "Penne in a spicy tomato sauce.", "بينا بصوص الطماطم الحار.", "penne", "spicy"],
    ["Pasta Negresco", "125.00", "مكرونة نجرسكو", "Baked pasta negresco with a golden top.", "مكرونة نجرسكو مخبوزة بوجه ذهبي.", "bakedpasta"]
  ]},
  { id: "pizza", ar: "البيتزا", en: "Pizza", items: [
    ["Margherita Pizza", ["200.00", "250.00"], "بيتزا مارجريتا", "The classic margherita pizza.", "بيتزا مارجريتا الكلاسيكية.", "pizza"],
    ["Shrimp Pizza", ["300.00", "400.00"], "بيتزا جمبري", "Pizza topped with shrimp.", "بيتزا بالجمبري.", "shrimppizza", "seafood"],
    ["Chicken Pizza", ["250.00", "300.00"], "بيتزا بالدجاج", "Pizza topped with chicken.", "بيتزا بالدجاج.", "chickenpizza"],
    ["Hot Dog Pizza", ["250.00", "300.00"], "بيتزا هوت دوج", "Pizza topped with hot dog.", "بيتزا بالهوت دوج.", "hotdogpizza"],
    ["Tuna Pizza", ["300.00", "350.00"], "بيتزا تونة", "Pizza topped with tuna.", "بيتزا بالتونة.", "tunapizza", "seafood"]
  ]},
  { id: "sandwiches", ar: "الساندوتشات والبرجر", en: "Sandwiches & Burgers",
    noteAr: "جميع الساندوتشات تقدم مع البطاطس المقلية والمخللات",
    noteEn: "All sandwiches are served with French fries and pickles", items: [
    ["Beef Burger", "240.00", "برجر لحمة", "Beef burger with fries and pickles.", "برجر لحمة مع البطاطس والمخللات.", "burger"],
    ["Chicken Burger", "210.00", "برجر فراخ", "Chicken burger with fries and pickles.", "برجر فراخ مع البطاطس والمخللات.", "chickenburger"],
    ["Beef Steak", "250.00", "شريحة لحمة بقري استيك", "Beef steak sandwich with fries.", "ساندوتش استيك لحم بقري مع البطاطس.", "steak"],
    ["Kofta", "200.00", "كفتة", "Kofta sandwich with fries and pickles.", "ساندوتش كفتة مع البطاطس والمخللات.", "kofta"],
    ["Chicken Pane", "210.00", "فراخ بانية", "Crispy chicken pane sandwich.", "ساندوتش فراخ بانية مقرمش.", "breadedchicken"],
    ["Fried Shrimp", "290.00", "جمبري مقلي", "Fried shrimp sandwich.", "ساندوتش جمبري مقلي.", "shrimp", "seafood"],
    ["Club Sandwich", "270.00", "كلوب ساندويتش", "The classic triple club sandwich.", "كلوب ساندويتش الكلاسيكي.", "clubsandwich"],
    ["Shish Tawook Sandwich", "220.00", "شيش طاووك ساندويتش", "Shish tawook sandwich with fries.", "ساندوتش شيش طاووك مع البطاطس.", "shishtawook"],
    ["Chicken Shawarma", "210.00", "شاورمة فراخ", "Chicken shawarma sandwich.", "ساندوتش شاورمة فراخ.", "shawarma"],
    ["Beef Shawarma", "220.00", "شاورمة لحمة", "Beef shawarma sandwich.", "ساندوتش شاورمة لحمة.", "beefshawarma"]
  ]},
  { id: "midnight", ar: "قائمة ما بعد منتصف الليل", en: "After Midnight", items: [
    ["Assorted Salad", "80.00", "سلطة متنوعة", "A mixed assorted salad.", "سلطة مشكلة متنوعة.", "chefsalad"],
    ["Burger", "225.00", "برجر", "A late-night burger.", "برجر لوجبة ما بعد منتصف الليل.", "burger"],
    ["Pane", "350.00", "بانية", "Crispy pane plate.", "طبق بانية مقرمش.", "breadedchicken"],
    ["Oriental Salad", "80.00", "سلطة شرقية", "Oriental-style salad.", "سلطة على الطريقة الشرقية.", "fattoush"],
    ["Assorted Cheese Platter", "200.00", "طبق جبن مشكل", "A platter of assorted cheeses.", "طبق من تشكيلة الأجبان.", "cheeseplatter"]
  ]},
  { id: "children", ar: "قائمة الأطفال", en: "Children's Menu", items: [
    ["French Fries", ["40.00", "80.00"], "بطاطس مقلية", "Golden French fries.", "بطاطس مقلية ذهبية.", "fries"],
    ["Beef Burger", "240.00", "برجر لحم", "Beef burger for our young guests.", "برجر لحم لضيوفنا الصغار.", "burger"],
    ["Chicken Burger", "210.00", "برجر دجاج", "Chicken burger for our young guests.", "برجر دجاج لضيوفنا الصغار.", "chickenburger"],
    ["Spaghetti", "100.00", "اسباجتي", "Spaghetti for kids.", "اسباجتي للأطفال.", "bolognese"],
    ["Pasta", "100.00", "مكرونة", "Pasta for kids.", "مكرونة للأطفال.", "penne"],
    ["Small Margherita Pizza", "120.00", "بيتزا مارجريتا صغيرة", "A small margherita pizza.", "بيتزا مارجريتا صغيرة.", "pizza"]
  ]},
  { id: "desserts", ar: "الحلويات", en: "Fruits & Desserts", items: [
    ["Om Ali with Nuts", "110.00", "ام على مكسرات", "Om Ali topped with nuts.", "أم علي بالمكسرات.", "omali", "chef"],
    ["Ice Cream Fruit Salad", "100.00", "سلطة فواكه ايس كريم", "Fruit salad with ice cream.", "سلطة فواكه مع الآيس كريم.", "icecream"],
    ["Crème Caramel", "100.00", "كريم كراميل", "Classic crème caramel.", "كريم كراميل كلاسيكي.", "caramel"],
    ["Ice Cream", "100.00", "ايس كريم", "A scoop of ice cream.", "آيس كريم.", "icecream2"],
    ["Gateau (2 Pieces)", "100.00", "جاتوه قطعتين", "Two pieces of gateau.", "قطعتان من الجاتوه.", "cake"],
    ["Oriental Dessert Plate", "100.00", "طبق شرقي", "An oriental sweets plate.", "طبق حلويات شرقية.", "baklava"]
  ]},
  { id: "hot", ar: "المشروبات الساخنة", en: "Hot Drinks", items: [
    ["Turkish Coffee", "75.00", "قهوة تركي", "Traditional Turkish coffee.", "قهوة تركي تقليدية.", "turkishcoffee"],
    ["French Coffee", "85.00", "قهوة فرنساوي", "French-style coffee.", "قهوة على الطريقة الفرنسية.", "frenchcoffee"],
    ["Instant Coffee / Nescafé", "85.00", "نسكافيه", "Instant coffee, served hot.", "نسكافيه ساخن.", "nescafe"],
    ["Hazelnut Coffee", "95.00", "قهوة بندق", "Coffee with hazelnut flavour.", "قهوة بنكهة البندق.", "hazelnutcoffee"],
    ["Tea / Mint / Anise", "50.00", "شاي - نعناع - ينسون", "Tea, mint or anise, as you like.", "شاي أو نعناع أو ينسون حسب اختيارك.", "tea"],
    ["Tea with Milk", "65.00", "شاي باللبن", "Tea with milk.", "شاي باللبن.", "teamilk"],
    ["Hot Chocolate", "95.00", "مشروب الشوكولا الساخن", "A warm hot chocolate.", "مشروب شوكولاتة ساخن.", "hotchocolate"],
    ["Cappuccino", "95.00", "كابتشينو", "Cappuccino with steamed milk foam.", "كابتشينو برغوة اللبن.", "cappuccino"],
    ["Coffee Mix (3-in-1)", "65.00", "كوفي ميكس", "3-in-1 coffee mix.", "كوفي ميكس ٣ في ١.", "coffeemix"],
    ["Karak Tea", "70.00", "شاي كرك", "Spiced karak tea.", "شاي كرك بالتوابل.", "karak"],
    ["Karak Tea with Extra Milk", "85.00", "شاي كرك باللبن", "Karak tea with extra milk.", "شاي كرك بلبن إضافي.", "karakmilk"],
    ["Espresso", "100.00", "اسبرسو", "A strong espresso shot.", "شوت اسبرسو مركز.", "espresso"]
  ]},
  { id: "cold", ar: "المشروبات الباردة", en: "Cold Drinks", items: [
    ["Small Can", "50.00", "كانز صغير", "A small soft-drink can.", "كانز مشروب غازي صغير.", "soda"],
    ["Birell", "50.00", "بيريل", "Birell malt drink.", "مشروب شعير بيريل.", "birell"],
    ["Fayrouz", "50.00", "فيروز", "Fayrouz malt drink.", "مشروب شعير فيروز.", "fayrouz"],
    ["Gold", "50.00", "جولد", "Gold soft drink.", "مشروب جولد الغازي.", "gold"],
    ["Small Water", "30.00", "مياة صغيرة", "Small mineral water.", "مياه معدنية صغيرة.", "water"],
    ["Large Water", "40.00", "مياة كبيرة", "Large mineral water.", "مياه معدنية كبيرة.", "water2"],
    ["Red Bull", "220.00", "ريدبول", "Red Bull energy drink.", "مشروب الطاقة ريدبول.", "energydrink"],
    ["Volt", "70.00", "فولت", "Volt energy drink.", "مشروب الطاقة فولت.", "volt"],
    ["Twist", "70.00", "تويست", "Twist soft drink.", "مشروب تويست الغازي.", "twist"],
    ["Sunshine", "80.00", "صن شاين", "Sunshine juice drink.", "مشروب صن شاين.", "sunshine"],
    ["Packaged Juice", "35.00", "عصير علب", "Packaged juice.", "عصير معلب.", "juicebox"]
  ]},
  { id: "fresh", ar: "العصائر الطازجة", en: "Fresh Juices", items: [
    ["Orange", "105.00", "البرتقال", "Freshly squeezed orange juice.", "عصير برتقال طازج.", "orangejuice"],
    ["Lemon", "105.00", "ليمون", "Fresh lemon juice.", "عصير ليمون طازج.", "lemonade"],
    ["Guava", "105.00", "جوافة", "Fresh guava juice.", "عصير جوافة طازج.", "guavajuice"],
    ["Mango", "190.00", "مانجو", "Fresh mango juice.", "عصير مانجو طازج.", "mangojuice"],
    ["Strawberry", "140.00", "فراولة", "Fresh strawberry juice.", "عصير فراولة طازج.", "strawberryjuice"],
    ["Banana with Milk", "105.00", "موز باللبن", "Banana blended with milk.", "موز باللبن.", "bananamilk"],
    ["Cocktail", "170.00", "كوكتيل", "A layered fresh-fruit cocktail.", "كوكتيل فواكه طازجة.", "cocktailjuice"]
  ]},
  { id: "iced", ar: "المشروبات المثلجة", en: "Iced Drinks", items: [
    ["Milkshake", "130.00", "ميلك شيك", "A creamy milkshake.", "ميلك شيك كريمي.", "milkshake"],
    ["Blueberry Milkshake", "130.00", "ميلك شيك بلوبيري", "Blueberry milkshake.", "ميلك شيك بالتوت الأزرق.", "blueberrymilkshake"],
    ["Iced Oreo", "155.00", "ايس اوريو", "Iced Oreo drink.", "مشروب آيس أوريو.", "icedoreo"],
    ["Iced Mocha", "70.00", "ايس موكا", "Iced mocha coffee.", "قهوة آيس موكا.", "icedcoffee"],
    ["Frappuccino", "130.00", "فرابتشينو", "Blended frappuccino.", "فرابتشينو مثلج.", "frappuccino"],
    ["Mojito Soda", "130.00", "موهيتو صودا", "Mint and lime mojito soda.", "موهيتو صودا بالنعناع والليمون.", "mojito"],
    ["Smoothie", "120.00", "سموذي", "A fresh fruit smoothie.", "سموذي فواكه طازجة.", "smoothie"]
  ]}
];


/* ============================================================
   Embedded photos live in assets/images-1.js ... images-8.js
   (FOOD_IMAGES + SITE_IMAGES as data URIs), split into small
   files so each one pushes to GitHub in a single request.
   index.html loads them in order after this file, before
   app.js. This file is menu/TV/text data only.
   ============================================================ */

/* ============================================================
   TV Channels List — transcribed exactly from the hotel's
   printed "TV Channels List" sheet (photo, 2026-12-27).
   Channel shape: [number, nameEn, nameAr]
   ============================================================ */
var TV_CHANNELS = [
  { id: "religious", ar: "قنوات دينية", en: "Religious Channels", items: [
    [2, "Almajid", "المجد للقرآن الكريم"],
    [3, "Masr Quran Kareem", "مصر للقرآن الكريم"]
  ]},
  { id: "drama", ar: "قنوات الدراما", en: "Drama Channels", items: [
    [4, "ON Drama", "اون دراما"],
    [5, "DMC Drama", "دي أم سي دراما"],
    [6, "CBC Drama", "سي بي سي دراما"],
    [7, "MBC Drama HD", "ام بي سي دراما"],
    [8, "PNC Drama", "بانوراما دراما"],
    [9, "PNC Drama 2", "بانوراما دراما 2"],
    [10, "Nile Drama", "نايل دراما"],
    [11, "Al hayat Muslsalat", "الحياة مسلسلات"],
    [12, "Melody Drama", "ميلودي دراما"],
    [13, "Al nahar Drama", "النهار دراما"],
    [14, "ONE Drama", "وان دراما"],
    [17, "Rotana Drama", "روتانا دراما"]
  ]},
  { id: "arabic-movies", ar: "قنوات الافلام العربية", en: "Arabic Movie Channels", items: [
    [18, "Al shasha Cinema", "الشاشة سينما"],
    [20, "Melody Aflam", "ميلودي أفلام"],
    [22, "Nile Cinema", "نايل سينما"],
    [24, "Rotana Cinema EGY", "روتانا سينما"],
    [25, "Rotana Cinema EGY HD", "روتانا سينما"],
    [26, "PNC Film", "بانوراما فيلم"],
    [27, "M Classic", "أم كلاسيك"],
    [29, "Rotana Cinema KSA", "روتانا سينما"],
    [30, "Rotana Classic", "روتانا كلاسيك"]
  ]},
  { id: "english-movies", ar: "قنوات الافلام الأجنبية", en: "English Movie Channels", items: [
    [19, "Fox Movies", "فوكس موفيز"],
    [21, "MIX", "ميكس"],
    [23, "ONE Movies", "وان موفيز"],
    [28, "MBC 2", "أم بي سي 2"],
    [31, "MBC Action", "أم بي سي أكشن"]
  ]},
  { id: "kids-music", ar: "قنوات الأطفال والموسيقى", en: "Kids & Music Channels", items: [
    [60, "MBC 3", "أم بي سي 3"],
    [61, "Baby Kids TV", "بيبي كيدز"],
    [62, "Spacetoon Arabic", "سبيستون عربية"],
    [66, "Rotana Clip", "روتانا كليب"],
    [67, "Rotana Music", "روتانا ميوزك"]
  ]},
  { id: "variety", ar: "المنوعات", en: "Variety / Entertainment", items: [
    [1, "Hotel information channel", "قناة المعلومات الخاصة بالفندق"],
    [32, "MBC IRAQ", "أم بي سي عراق"],
    [37, "Nile Life", "نايل لايف"],
    [43, "Al Masryia", "المصرية"],
    [44, "DMC", "دي أم سي"],
    [45, "MBC Masr", "أم بي سي مصر"],
    [46, "MBC Masr 2", "أم بي سي مصر 2"],
    [47, "ON E", "اون اي"],
    [48, "Al nahar One", "النهار وان"],
    [49, "Sada El Balad", "صدى البلد"],
    [50, "CBC", "سي بي سي"],
    [51, "Sada El Balad 2", "صدى البلد 2"],
    [57, "Ten TV", "تن تي في"],
    [58, "Althanya", "الثانية"],
    [59, "CBC Sofra", "سي بي سي سفرة"],
    [64, "MBC 4", "ام بي سي 4"],
    [65, "MBC 1", "ام بي سي 1"],
    [68, "Modulator", "مديوليتر"],
    [69, "Modulator", "مديوليتر"]
  ]},
  { id: "sports", ar: "قنوات الرياضة", en: "Sports Channels", items: [
    [52, "ON Time Sports HD", "اون تايم سبورت"],
    [53, "ON Time Sports 2 HD", "اون تايم سبورت 2"],
    [54, "bein Sport", "بي ان سبورت"],
    [55, "Nile Sport", "نايل سبورت"],
    [56, "Zamalek Sports", "الزمالك سبورت"]
  ]},
  { id: "news", ar: "قنوات الاخبار", en: "News Channels", items: [
    [33, "BBC Arabic", "بي بي سي عربية"],
    [34, "Aljazeera", "الجزيرة"],
    [35, "Nile News", "نايل نيوز"],
    [36, "Extra News", "اكسترا نيوز"],
    [38, "France (24) In Arabic", "فرنسا (24) بالعربية"],
    [39, "Al Hadath", "الحدث"],
    [40, "Al Arabiya", "العربية"],
    [41, "Aljazeera Mubasher", "الجزيرة مباشر"],
    [42, "Sky News Arabic", "سكاي نيوز عربية"],
    [63, "BBC World (Radio)", "بي بي سي (راديو)"]
  ]}
];
