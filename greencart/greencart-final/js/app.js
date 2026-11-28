// ---------------------------------------------------------------------------
// Green Cart preview: the whole site in one page, with data kept in memory.
// ---------------------------------------------------------------------------
const E = {tomato:['🍅','#fde3dc'],potato:['🥔','#f1e4cf'],brinjal:['🍆','#e9defa'],carrot:['🥕','#ffe5cc'],chili:['🌶️','#dff3d6'],onion:['🧅','#f6e1ea'],garlic:['🧄','#f3efe6'],cucumber:['🥒','#dcf2df'],pumpkin:['🎃','#ffe6c2'],spinach:['🥬','#dcf2d3'],broccoli:['🥦','#e0f1d8'],corn:['🌽','#fdf1c4'],mango:['🥭','#ffe9b8'],banana:['🍌','#fff3bf'],pineapple:['🍍','#fbeeb6'],watermelon:['🍉','#ffdfe0'],coconut:['🥥','#ece3d6'],lemon:['🍋','#fbf6b8'],rice:['🍚','#eef0f2'],peanut:['🥜','#f3e2c7'],egg:['🥚','#f7eede'],milk:['🥛','#e3eefb'],honey:['🍯','#ffe9b0'],cauliflower:['🥦','#f4f1e6'],cabbage:['🥬','#e6f4dc'],bittergourd:['🥒','#d6ecd0'],sweetpotato:['🍠','#f7e0d6'],peas:['🫛','#e1f2d6'],capsicum:['🫑','#e3f3dc'],mushroom:['🍄','#f1e9e0'],ginger:['🫚','#f6ead3'],guava:['🍐','#e8f4d4'],papaya:['🍈','#ffe7cf'],litchi:['🍒','#fde0e3'],malta:['🍊','#ffe8c9'],strawberry:['🍓','#ffe0e3'],dragonfruit:['🐉','#fbe0f0'],boroi:['🍏','#e6f5d6'],lentil:['🫘','#fbe3d3'],aromarice:['🌾','#f6efd9'],atta:['🫓','#f5ecdb'],chickpea:['🧆','#f6ecd6'],duckegg:['🥚','#eef2ea'],doi:['🍮','#f9e6cf'],ghee:['🧈','#fff1c7'],chhana:['🧀','#fff6d9'],mustardoil:['🫙','#fbf1c2'],turmeric:['🧂','#fff0c2'],gur:['🍫','#efe1d2'],tea:['🍵','#e2f0dc'],cabbage:['🥬','#e6f4dc'],ginger:['🫚','#f6ead3'],mushroom:['🍄','#f1e9e0'],capsicum:['🫑','#e3f3dc'],redcapsicum:['🫑','#fde0dc'],yellowcapsicum:['🫑','#fff3c4'],sweetpotato:['🍠','#f7e0d6'],beetroot:['🟣','#f3dde8'],zucchini:['🥒','#dcf2df'],leek:['🧅','#e4f2e0'],vinetomato:['🍅','#fde3dc'],beeftomato:['🍅','#fde3dc'],lime:['🍋','#e8f5d0'],papaya:['🍈','#ffe7cf'],pomegranate:['🔴','#fbe0e3'],malta:['🍊','#ffe8c9'],komola:['🍊','#ffe8c9'],bangi:['🍈','#f4f0dc'],honeydew:['🍈','#fff3c4'],passion:['🟣','#efe2f3'],avocado:['🥑','#e3efd6'],grapefruit:['🍊','#ffe3d6'],greenapple:['🍏','#e6f5d6'],pear:['🍐','#f3ecd3'],fazli:['🥭','#ffe9b8'],strawberry:['🍓','#ffe0e3'],champa:['🍌','#fff3bf'],kiwi:['🥝','#e6f2d6'],peach:['🍑','#ffe4d6']};
// Photos loaded over the internet from Wikimedia Commons (the illustration shows if one cannot load)
const REMOVED = ['fazli', 'champa']; // products taken out of the shop
const REMOTE = {"chili": "https://commons.wikimedia.org/wiki/Special:FilePath/Green-chillies.jpg?width=480", "pumpkin": "https://commons.wikimedia.org/wiki/Special:FilePath/Vegetable_pumpkin.jpg?width=480", "spinach": "https://commons.wikimedia.org/wiki/Special:FilePath/Spinach_leaves.jpg?width=480", "broccoli": "https://commons.wikimedia.org/wiki/Special:FilePath/Broccoli.jpg?width=480", "corn": "https://commons.wikimedia.org/wiki/Special:FilePath/Corn_on_the_cob_%28sweet_corn%29.jpg?width=480", "coconut": "https://commons.wikimedia.org/wiki/Special:FilePath/Coconut_green.JPG?width=480", "rice": "https://commons.wikimedia.org/wiki/Special:FilePath/WhiteRice.jpg?width=480", "peanut": "https://commons.wikimedia.org/wiki/Special:FilePath/Peanuts_%28Arachis_hypogaea%29_-_in_shell%2C_shell_cracked_open%2C_shelled%2C_peeled.jpg?width=480", "egg": "https://commons.wikimedia.org/wiki/Special:FilePath/Brown-eggs.jpg?width=480", "milk": "https://commons.wikimedia.org/wiki/Special:FilePath/Glass_of_milk.jpg?width=480", "honey": "https://commons.wikimedia.org/wiki/Special:FilePath/Runny_hunny.jpg?width=480"};
const CATS = ['Vegetables','Fruits','Grains & Pulses','Dairy & Eggs','Others'];
const CAT_ICON = {Vegetables:'🥕',Fruits:'🥭','Grains & Pulses':'🌾','Dairy & Eggs':'🥚',Others:'🍯'};
const STEPS = ['Pending','Confirmed','Preparing','Dispatched','Delivered'];
const FEE = 60;
const daysAgo = (n) => new Date(Date.now() - n * 864e5);

const S = {
  user: null, route: { name: 'home' }, cart: [], menu: false,
  f: { q: '', category: '', min: '', max: '', inStock: false, sort: 'newest' },
  ftab: 'products', pform: null, reviewEdit: null, atab: 'orders', placed: null, confirmCancel: null,
  users: [
    { id: 1, name: 'Green Cart Admin', email: 'admin@greencart.test', pw: 'Admin@123', role: 'admin', phone: '01700000000', address: 'Green Cart Office, Dhaka', active: true, created: daysAgo(90) },
    { id: 2, name: 'Nusrat Jahan', email: 'customer@greencart.test', pw: 'Customer@123', role: 'customer', phone: '01811000001', address: 'House 12, Road 5, Dhanmondi, Dhaka 1205', active: true, created: daysAgo(40) },
    { id: 3, name: 'Rahim Uddin', email: 'farmer1@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000001', address: 'Shibganj Upazila, Bogura', active: true, created: daysAgo(80), farm: 'Sobuj Khamar', origin: 'Bogura', about: 'Family-run vegetable farm on the banks of the Karatoya. We harvest in the morning and ship the same day.' },
    { id: 4, name: 'Fatema Begum', email: 'farmer2@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000002', address: 'Bagha Upazila, Rajshahi', active: true, created: daysAgo(75), farm: 'Padma Orchard', origin: 'Rajshahi', about: 'Third-generation mango and fruit growers from the heart of Rajshahi.' },
    { id: 5, name: 'Jashim Chowdhury', email: 'farmer3@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000003', address: 'Sunamganj Road, Sylhet', active: true, created: daysAgo(70), farm: 'Haor Fresh Agro', origin: 'Sylhet', about: 'Rice, dairy and pantry staples from the haor region.' },
    { id: 6, name: 'Abdul Karim', email: 'farmer4@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000004', address: 'Barobazar, Jhenaidah Road, Jashore', active: true, created: daysAgo(60), farm: 'Jashore Sobji Ghor', origin: 'Jashore', about: 'Vegetable growers from Jashore, the vegetable basket of Bangladesh. Winter greens and khejur gur are our speciality.' },
    { id: 7, name: 'Ching Mong Marma', email: 'farmer5@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000005', address: 'Ruma Road, Bandarban Hill District', active: true, created: daysAgo(55), farm: 'Hill Track Orchard', origin: 'Bandarban', about: 'Hillside orchard growing papaya, malta and dragon fruit without chemical sprays.' },
    { id: 8, name: 'Mizanur Rahman', email: 'farmer6@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000006', address: 'Burichang Upazila, Cumilla', active: true, created: daysAgo(54), farm: 'Gomti Green Fields', origin: 'Cumilla', about: 'Tomato and vegetable growers on the fertile plains beside the Gomti river.' },
    { id: 9, name: 'Shahida Akter', email: 'farmer7@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000007', address: 'Belabo Upazila, Narsingdi', active: true, created: daysAgo(53), farm: 'Meghna Sobji Bari', origin: 'Narsingdi', about: 'Small family farm known for long purple brinjal and fresh greens.' },
    { id: 10, name: 'Harun Or Rashid', email: 'farmer8@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000008', address: 'Singair Upazila, Manikganj', active: true, created: daysAgo(52), farm: 'Dhaleshwari Farm', origin: 'Manikganj', about: 'Winter vegetable farm specialising in sweet, crunchy carrots.' },
    { id: 11, name: 'Rokeya Khatun', email: 'farmer9@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000009', address: 'Kumarkhali Upazila, Kushtia', active: true, created: daysAgo(51), farm: 'Gorai Chili Garden', origin: 'Kushtia', about: 'Chili and spice growers who pick every batch fresh before delivery.' },
    { id: 12, name: 'Anwar Hossain', email: 'farmer10@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000010', address: 'Boalmari Upazila, Faridpur', active: true, created: daysAgo(50), farm: 'Kumar Nodi Krishi', origin: 'Faridpur', about: 'Onion growers from Faridpur, one of the country\'s main onion districts.' },
    { id: 13, name: 'Selina Parvin', email: 'farmer11@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000011', address: 'Gurudaspur Upazila, Natore', active: true, created: daysAgo(49), farm: 'Chalan Beel Agro', origin: 'Natore', about: 'Garlic and spice crops grown on the edge of Chalan Beel.' },
    { id: 14, name: 'Kamal Pasha', email: 'farmer12@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000012', address: 'Sirajdikhan Upazila, Munshiganj', active: true, created: daysAgo(48), farm: 'Ichamati Khamar', origin: 'Munshiganj', about: 'Cucumber and salad vegetables grown close to Dhaka and sent out the same day.' },
    { id: 15, name: 'Nurjahan Bibi', email: 'farmer13@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000013', address: 'Mithapukur Upazila, Rangpur', active: true, created: daysAgo(47), farm: 'Teesta Kumra Bari', origin: 'Rangpur', about: 'Pumpkin and gourd farm in the north, using compost from our own cattle.' },
    { id: 16, name: 'Delwar Molla', email: 'farmer14@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000014', address: 'Kapasia Upazila, Gazipur', active: true, created: daysAgo(46), farm: 'Bhawal Shak Sobji', origin: 'Gazipur', about: 'Leafy greens cut at dawn and tied into fresh bunches.' },
    { id: 17, name: 'Tahmina Sultana', email: 'farmer15@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000015', address: 'Rupganj Upazila, Narayanganj', active: true, created: daysAgo(45), farm: 'Shitalakshya Greens', origin: 'Narayanganj', about: 'Grows broccoli and other winter vegetables near the Shitalakshya river.' },
    { id: 18, name: 'Biren Chandra Roy', email: 'farmer16@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000016', address: 'Birganj Upazila, Dinajpur', active: true, created: daysAgo(44), farm: 'Punarbhaba Bhutta Khet', origin: 'Dinajpur', about: 'Sweet corn and maize growers from the northern plains.' },
    { id: 19, name: 'Shafiqul Islam', email: 'farmer17@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000017', address: 'Madhupur Upazila, Tangail', active: true, created: daysAgo(43), farm: 'Madhupur Kola Bagan', origin: 'Tangail', about: 'Banana gardens on the red soil of the Madhupur tract.' },
    { id: 20, name: 'Rina Das', email: 'farmer18@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000018', address: 'Sreemangal Upazila, Moulvibazar', active: true, created: daysAgo(42), farm: 'Sreemangal Anaras Bagan', origin: 'Moulvibazar', about: 'Pineapple growers on the tea-garden hills of Sreemangal.' },
    { id: 21, name: 'Jalal Gazi', email: 'farmer19@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000019', address: 'Kalapara Upazila, Patuakhali', active: true, created: daysAgo(41), farm: 'Kuakata Tormuj Khet', origin: 'Patuakhali', about: 'Watermelons grown on the coastal sandy soil near Kuakata.' },
    { id: 22, name: 'Monira Ferdousi', email: 'farmer20@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000020', address: 'Banaripara Upazila, Barishal', active: true, created: daysAgo(40), farm: 'Kirtankhola Narikel Bagan', origin: 'Barishal', about: 'Coconut and daab groves in the canals of Barishal.' },
    { id: 23, name: 'Abul Kalam Azad', email: 'farmer21@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000021', address: 'Chunarughat Upazila, Habiganj', active: true, created: daysAgo(39), farm: 'Khowai Lebu Bagan', origin: 'Habiganj', about: 'Kagoji lemon gardens at the foot of the Habiganj hills.' },
    { id: 24, name: 'Moslem Sheikh', email: 'farmer22@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000022', address: 'Manda Upazila, Naogaon', active: true, created: daysAgo(38), farm: 'Barind Dhan Ghor', origin: 'Naogaon', about: 'Rice farmers and millers from Naogaon, the rice bowl of the Barind.' },
    { id: 25, name: 'Sufia Pramanik', email: 'farmer23@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000023', address: 'Aditmari Upazila, Lalmonirhat', active: true, created: daysAgo(37), farm: 'Dharla Char Badam', origin: 'Lalmonirhat', about: 'Peanuts grown on the river chars and dried in the sun.' },
    { id: 26, name: 'Rafiqul Alam', email: 'farmer24@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000024', address: 'Trishal Upazila, Mymensingh', active: true, created: daysAgo(36), farm: 'Brahmaputra Poultry', origin: 'Mymensingh', about: 'Free-roaming hens and eggs collected fresh every morning.' },
    { id: 27, name: 'Laily Mahmud', email: 'farmer25@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000025', address: 'Shahjadpur Upazila, Sirajganj', active: true, created: daysAgo(35), farm: 'Bathan Dairy', origin: 'Sirajganj', about: 'Dairy family from the Bathan grazing lands of Shahjadpur.' },
    { id: 28, name: 'Gopal Mondal', email: 'farmer26@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000026', address: 'Shyamnagar Upazila, Satkhira', active: true, created: daysAgo(34), farm: 'Sundarban Mou Ghor', origin: 'Satkhira', about: 'Mawali family collecting wild honey on the edge of the Sundarbans.' },
    { id: 29, name: 'Hasina Mamun', email: 'farmer27@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000027', address: 'Alamdanga Upazila, Chuadanga', active: true, created: daysAgo(33), farm: 'Mathabhanga Krishi Khamar', origin: 'Chuadanga', about: 'Winter cabbage and cauliflower growers.' },
    { id: 30, name: 'Tanvir Ahmed', email: 'farmer28@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000028', address: 'Ishwardi Upazila, Pabna', active: true, created: daysAgo(32), farm: 'Ishwardi Mushroom House', origin: 'Pabna', about: 'Indoor mushroom farm growing on rice straw.' },
    { id: 31, name: 'Jahanara Khanam', email: 'farmer29@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000029', address: 'Mujibnagar Upazila, Meherpur', active: true, created: daysAgo(31), farm: 'Mujibnagar Greenhouse', origin: 'Meherpur', about: 'Greenhouse growers of capsicum and salad vegetables.' },
    { id: 32, name: 'Saiful Talukder', email: 'farmer30@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000030', address: 'Lohagara Upazila, Narail', active: true, created: daysAgo(30), farm: 'Chitra Polyhouse', origin: 'Narail', about: 'Polyhouse farm known for sweet, fully ripened red capsicum.' },
    { id: 33, name: 'Parul Rani Saha', email: 'farmer31@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000031', address: 'Shalikha Upazila, Magura', active: true, created: daysAgo(29), farm: 'Madhumati Agro', origin: 'Magura', about: 'Young farm growing yellow capsicum and new vegetables.' },
    { id: 34, name: 'Ashraful Haque', email: 'farmer32@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000032', address: 'Fulchhari Upazila, Gaibandha', active: true, created: daysAgo(28), farm: 'Ghaghot Char Khamar', origin: 'Gaibandha', about: 'Sweet potatoes grown on the sandy river chars of Gaibandha.' },
    { id: 35, name: 'Nasrin Haider', email: 'farmer33@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000033', address: 'Ranisankail Upazila, Thakurgaon', active: true, created: daysAgo(27), farm: 'Tangon Beet Farm', origin: 'Thakurgaon', about: 'Cool-season beetroot from the far north of the country.' },
    { id: 36, name: 'Mahbub Sarder', email: 'farmer34@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000034', address: 'Domar Upazila, Nilphamari', active: true, created: daysAgo(26), farm: 'Saidpur Sobji Ghor', origin: 'Nilphamari', about: 'Leeks, spring onions and winter herbs.' },
    { id: 37, name: 'Sharmin Siddiqua', email: 'farmer35@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000035', address: 'Pangsha Upazila, Rajbari', active: true, created: daysAgo(25), farm: 'Goalanda Tomato Bari', origin: 'Rajbari', about: 'Vine tomatoes grown on trellises and picked with the stem on.' },
    { id: 38, name: 'Abdur Rob', email: 'farmer36@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000036', address: 'Ulipur Upazila, Kurigram', active: true, created: daysAgo(24), farm: 'Jinjiram Char Krishi', origin: 'Kurigram', about: 'Large salad tomatoes from the Brahmaputra chars.' },
    { id: 39, name: 'Kulsum Patwari', email: 'farmer37@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000037', address: 'Matlab Upazila, Chandpur', active: true, created: daysAgo(23), farm: 'Dakatia Lebu Bagan', origin: 'Chandpur', about: 'Seedless lime orchard near the meeting of the Padma and Meghna.' },
    { id: 40, name: 'Aung Thowai Prue', email: 'farmer38@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000038', address: 'Matiranga Upazila, Khagrachari', active: true, created: daysAgo(22), farm: 'Alutila Hill Garden', origin: 'Khagrachari', about: 'Hill garden growing papaya and bananas without chemical sprays.' },
    { id: 41, name: 'Habibur Mridha', email: 'farmer39@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000039', address: 'Panchbibi Upazila, Joypurhat', active: true, created: daysAgo(21), farm: 'Tulshiganga Fruit Garden', origin: 'Joypurhat', about: 'Pomegranate and guava growers from the north-west.' },
    { id: 42, name: 'Sushmita Chakma', email: 'farmer40@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000040', address: 'Kaptai Upazila, Rangamati', active: true, created: daysAgo(20), farm: 'Kaptai Hill Orchard', origin: 'Rangamati', about: 'Malta and citrus orchard on the hills above Kaptai lake.' },
    { id: 43, name: 'Mannan Akanda', email: 'farmer41@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000041', address: 'Bakshiganj Upazila, Jamalpur', active: true, created: daysAgo(19), farm: 'Bakshiganj Komola Bagan', origin: 'Jamalpur', about: 'Easy-peel mandarins from the hills along the Meghalaya border.' },
    { id: 44, name: 'Nazma Majumder', email: 'farmer42@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000042', address: 'Companiganj Upazila, Noakhali', active: true, created: daysAgo(18), farm: 'Bamni Phol Bagan', origin: 'Noakhali', about: 'Bangi melons and summer fruit from the coastal plains.' },
    { id: 45, name: 'Zakir Bhuiyan', email: 'farmer43@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000043', address: 'Chhagalnaiya Upazila, Feni', active: true, created: daysAgo(17), farm: 'Muhuri Fruit Farm', origin: 'Feni', about: 'Grows honeydew and other melons in the dry season.' },
    { id: 46, name: 'Kyaw Sein Rakhine', email: 'farmer44@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000044', address: 'Ramu Upazila, Cox\'s Bazar', active: true, created: daysAgo(16), farm: 'Ramu Hill Orchard', origin: 'Cox\'s Bazar', about: 'Hill orchard growing avocado and tropical fruit.' },
    { id: 47, name: 'Nasima Kabir', email: 'farmer45@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000045', address: 'Sitakunda Upazila, Chattogram', active: true, created: daysAgo(15), farm: 'Sitakunda Citrus Garden', origin: 'Chattogram', about: 'Grapefruit and citrus on the slopes of the Sitakunda hills.' },
    { id: 48, name: 'Ataur Sarkar', email: 'farmer46@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000046', address: 'Tetulia Upazila, Panchagarh', active: true, created: daysAgo(14), farm: 'Tetulia Fruit Garden', origin: 'Panchagarh', about: 'Fruit garden in the coolest corner of the country, near the Himalayan foothills.' },
    { id: 49, name: 'Rehana Nahar', email: 'farmer47@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000047', address: 'Jhenaigati Upazila, Sherpur', active: true, created: daysAgo(13), farm: 'Garo Pahar Orchard', origin: 'Sherpur', about: 'Pears and fruit grown at the foot of the Garo hills.' },
    { id: 50, name: 'Golam Mostafa', email: 'farmer48@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000048', address: 'Gomastapur Upazila, Chapainawabganj', active: true, created: daysAgo(12), farm: 'Mahananda Aam Bagan', origin: 'Chapainawabganj', about: 'Mango orchard family from Chapainawabganj, famous for Fazli and Langra.' },
    { id: 51, name: 'Farhana Yasmin', email: 'farmer49@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000049', address: 'Bajitpur Upazila, Kishoreganj', active: true, created: daysAgo(11), farm: 'Narsunda Strawberry Farm', origin: 'Kishoreganj', about: 'Winter strawberry growers using raised beds and drip watering.' },
    { id: 52, name: 'Sukumar Hajong', email: 'farmer50@greencart.test', pw: 'Farmer@123', role: 'farmer', phone: '01711000050', address: 'Durgapur Upazila, Netrokona', active: true, created: daysAgo(10), farm: 'Someshwari Kola Bagan', origin: 'Netrokona', about: 'Champa banana gardens near the Someshwari river.' },
  ],
  products: [
    [8,'Tomato','Vegetables','kg',80,120,'tomato','Vine-ripened red tomatoes, firm and juicy. Good for salad and curry.'],
    [3,'Potato','Vegetables','kg',35,400,'potato','Bogura potatoes, washed and sorted. Stores well for weeks.'],
    [9,'Brinjal (Begun)','Vegetables','kg',60,90,'brinjal','Long purple brinjal, tender with few seeds. Perfect for begun bhaja.'],
    [10,'Carrot','Vegetables','kg',70,75,'carrot','Sweet, crunchy winter carrots.'],
    [11,'Green Chili','Vegetables','250 g',40,60,'chili','Fresh hot green chilies, picked the day before delivery.'],
    [12,'Onion','Vegetables','kg',65,300,'onion','Local deshi onion with a strong flavour.'],
    [13,'Garlic','Vegetables','500 g',110,80,'garlic','Deshi garlic, small cloves, strong aroma.'],
    [14,'Cucumber','Vegetables','kg',50,70,'cucumber','Crisp green cucumbers for salad.'],
    [15,'Sweet Pumpkin','Vegetables','piece',90,40,'pumpkin','Whole sweet pumpkin, about 1.5 to 2 kg each.'],
    [16,'Spinach (Palong Shak)','Vegetables','bunch',20,5,'spinach','Fresh leafy palong shak, tied in bunches.'],
    [17,'Broccoli','Vegetables','piece',55,0,'broccoli','Tight green heads, around 400 g each. Winter season only.'],
    [18,'Sweet Corn','Vegetables','piece',25,150,'corn','Sweet corn on the cob, great boiled or grilled.'],
    [4,'Mango','Fruits','kg',140,200,'mango','Rajshahi mangoes: fibreless, very sweet, naturally ripened.'],
    [19,'Banana','Fruits','dozen',90,110,'banana','Ripe bananas, sold by the dozen.'],
    [20,'Pineapple','Fruits','piece',60,65,'pineapple','Sweet honey-queen pineapple, medium size.'],
    [21,'Watermelon','Fruits','kg',45,500,'watermelon','Red, juicy watermelon. Whole fruits weigh 3 to 5 kg.'],
    [22,'Green Coconut (Daab)','Fruits','piece',80,90,'coconut','Tender green coconut full of sweet water.'],
    [23,'Lemon','Fruits','4 pieces',30,140,'lemon','Fragrant kagoji lemons.'],
    [24,'Miniket Rice','Grains & Pulses','kg',78,1000,'rice','Polished miniket rice, clean and stone-free.'],
    [25,'Peanuts','Grains & Pulses','500 g',95,85,'peanut','Sun-dried raw peanuts in the shell.'],
    [26,'Farm Eggs','Dairy & Eggs','dozen',150,160,'egg','Brown eggs from free-roaming hens, collected daily.'],
    [27,'Fresh Cow Milk','Dairy & Eggs','litre',90,50,'milk','Pasteurised full-cream milk, delivered chilled.'],
    [28,'Sundarban Honey','Others','500 g',450,35,'honey','Pure khalisha flower honey collected by mawalis of the Sundarbans.'],
    [29,'Cabbage (Badhakopi)','Vegetables','piece',40,95,'cabbage','Crisp green cabbage, 1 to 1.5 kg each.'],
    [5,'Ginger (Ada)','Vegetables','250 g',60,70,'ginger','Spicy deshi ginger from the Sylhet hills.'],
    [30,'Button Mushroom','Vegetables','200 g',90,4,'mushroom','Fresh brown button mushrooms grown indoors on rice straw.'],
    [31,'Green Capsicum','Vegetables','500 g',110,40,'capsicum','Glossy, firm green capsicum for stir-fries and salads.'],
    [32,'Red Capsicum','Vegetables','500 g',160,25,'redcapsicum','Sweet, fully ripened red capsicum.'],
    [33,'Yellow Capsicum','Vegetables','500 g',160,18,'yellowcapsicum','Mild and sweet yellow capsicum.'],
    [34,'Sweet Potato (Mishti Alu)','Vegetables','kg',55,120,'sweetpotato','Sweet potatoes from the sandy chars of Gaibandha.'],
    [35,'Beetroot','Vegetables','kg',90,45,'beetroot','Earthy winter beetroot, good for salad and juice.'],
    [6,'Zucchini','Vegetables','kg',120,3,'zucchini','Tender green zucchini, grown in Jashore in the cool season.'],
    [36,'Leek','Vegetables','bunch',60,20,'leek','Mild, sweet leeks for soups and stir-fries.'],
    [37,'Vine Tomato','Vegetables','kg',120,50,'vinetomato','Small, sweet tomatoes still on the vine.'],
    [38,'Big Salad Tomato','Vegetables','kg',110,35,'beeftomato','Large, meaty tomatoes for slicing.'],
    [39,'Seedless Lime','Fruits','4 pieces',40,120,'lime','Juicy seedless limes with a fresh, sharp taste.'],
    [40,'Papaya (Pepe)','Fruits','piece',70,40,'papaya','Ripe papaya, around 1 kg each.'],
    [41,'Pomegranate (Dalim)','Fruits','kg',320,30,'pomegranate','Deep red pomegranates full of juicy seeds.'],
    [42,'Sweet Orange (Malta)','Fruits','kg',160,55,'malta','Juicy sweet oranges from the hills.'],
    [43,'Mandarin (Komola)','Fruits','kg',200,0,'komola','Easy-peel hill mandarins. In season from December.'],
    [44,'Bangi Melon','Fruits','piece',90,30,'bangi','Fragrant, soft bangi melon, about 1 kg each.'],
    [45,'Honeydew Melon','Fruits','piece',150,12,'honeydew','Sweet yellow melon with pale, crisp flesh.'],
    [7,'Passion Fruit','Fruits','250 g',140,22,'passion','Tangy, aromatic passion fruit from the Bandarban hills.'],
    [46,'Avocado','Fruits','piece',180,8,'avocado','Creamy avocados from a hill orchard.'],
    [47,'Red Grapefruit','Fruits','kg',220,15,'grapefruit','Juicy, slightly bitter red grapefruit.'],
    [48,'Green Apple','Fruits','kg',280,20,'greenapple','Crisp, tart green apples.'],
    [49,'Pear (Nashpati)','Fruits','kg',260,18,'pear','Sweet, juicy pears.'],
    [50,'Fazli Mango','Fruits','kg',120,150,'fazli','Large, juicy Fazli mangoes from Chapainawabganj, a late-season favourite.'],
    [51,'Strawberry','Fruits','250 g',180,12,'strawberry','Sweet winter strawberries grown in Kishoreganj.'],
    [52,'Champa Banana','Fruits','dozen',80,60,'champa','Small, sweet champa kola with a tangy finish.'],
    [48,'Kiwi','Fruits','250 g',160,25,'kiwi','Tangy-sweet kiwis with bright green flesh, grown in Tetulia.'],
    [49,'Peach','Fruits','kg',380,18,'peach','Soft, fragrant peaches from the foot of the Garo hills.'],
  ].map(([farmerId, name, category, unit, price, stock, img, desc], i) => ({ id: i + 1, farmerId, name, category, unit, price, stock, img, desc, active: true, photo: PHOTOS[img] })).filter((p) => !REMOVED.includes(p.img)),
  orders: [
    { id: 1001, userId: 2, name: 'Nusrat Jahan', phone: '01811000001', address: 'House 12, Road 5, Dhanmondi, Dhaka 1205', date: daysAgo(7),
      items: [{ pid: 13, qty: 1, price: 140 }, { pid: 1, qty: 2, price: 80 }], subtotal: 300, fee: 60, total: 360, method: 'cod', pay: 'paid', status: 'Delivered', ref: '' },
  ],
  reviews: [{ id: 1, userId: 2, pid: 13, rating: 5, comment: 'Very sweet and arrived in perfect condition. Will order again.', date: daysAgo(5) }],
  nextId: { user: 53, product: 53, order: 1002, review: 2 },
  trkPlay: true, trkSpeed: 1,
};

// ---- helpers ----
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const taka = (n) => { const v = Number(n) || 0; return '৳' + v.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }); };
const fdate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const isPhone = (v) => /^(\+?88)?01[3-9]\d{8}$/.test(v);
const userOf = (id) => S.users.find((u) => u.id === id);
const prod = (id) => S.products.find((p) => p.id === id);
// Cards used in Bangladesh: [name, colour, who issues it]
const BRANDS = {
  visa: ['Visa', '#1a1f71', 'Debit and credit cards from almost every Bangladeshi bank'],
  mastercard: ['Mastercard', '#eb001b', 'Debit and credit cards from almost every Bangladeshi bank'],
  amex: ['American Express', '#2e77bc', 'Issued in Bangladesh by The City Bank'],
  nexus: ['DBBL Nexus', '#00703c', 'Local debit card of Dutch-Bangla Bank'],
  unionpay: ['UnionPay', '#d10429', 'Issued by several Bangladeshi banks'],
  qcash: ['Q-Cash', '#6b3fa0', 'Local debit card of the Q-Cash ATM network banks'],
};
const BANKS = ['BRAC Bank', 'The City Bank', 'Dutch-Bangla Bank (DBBL)', 'Eastern Bank (EBL)', 'Trust Bank', 'Dhaka Bank', 'Islami Bank Bangladesh', 'Prime Bank', 'Mutual Trust Bank', 'Bank Asia', 'Pubali Bank', 'Sonali Bank', 'Standard Chartered Bangladesh', 'Other Bangladeshi bank'];
const WALLETS = { bkash: ['bKash', '#e2136e'], nagad: ['Nagad', '#f6921e'], rocket: ['Rocket', '#8c3494'], upay: ['Upay', '#0b4f9c'] };
const DEMO_OTP = '123456';
const brandName = (b) => (BRANDS[b] || ['Card'])[0];
const walletName = (w) => (WALLETS[w] || ['Mobile banking'])[0];
const prepaid = (o) => o.method === 'card' || o.method === 'mobile';
const maskPhone = (p) => String(p || '').replace(/^(\+?88)?(\d{3})\d+(\d{3})$/, '$2*****$3');
const methodLabel = (o) => o.method === 'card' ? `${brandName(o.brand)} card${o.last4 ? ' ••••' + o.last4 : ''}`
  : o.method === 'mobile' ? `${walletName(o.wallet)}${o.wphone ? ' ' + maskPhone(o.wphone) : ''}` : 'Cash on Delivery';
// Luhn check: catches mistyped card numbers
const luhn = (n) => { let s = 0; [...n].reverse().forEach((d, i) => { let v = +d; if (i % 2) { v *= 2; if (v > 9) v -= 9; } s += v; }); return s % 10 === 0; };
// Progress bar shown on the payment pages
const paySteps = (o, at) => { const st = o.method === 'mobile' ? [`${walletName(o.wallet)} number`, 'OTP and PIN', 'Paid'] : ['Card details', 'Bank OTP', 'Paid'];
  return `<ol class="tracker pay-steps">${st.map((t, i) => `<li class="${i <= at ? 'done' : ''}">${i + 1}. ${t}</li>`).join('')}</ol>`; };
const brandBadge = (b) => `<span class="brand-badge" style="--b:${(BRANDS[b] || ['', '#555'])[1]}">${esc(brandName(b))}</span>`;
// Group a list of { p, qty } lines by the farmer who sells each product
const byFarmer = (lines) => { const m = new Map(); lines.forEach((l) => { if (!l.p) return; const f = userOf(l.p.farmerId); if (!m.has(f.id)) m.set(f.id, { f, lines: [] }); m.get(f.id).lines.push(l); }); return [...m.values()]; };
const farmerHead = (f, n) => `<div class="farmer-head"><span class="farmer-av" aria-hidden="true">🧑‍🌾</span><div class="grow"><strong>${esc(f.name)}</strong><span class="muted small"> · ${esc(f.farm)}, ${esc(f.origin)}</span></div>${n != null ? `<span class="tag tag-green">${n} item${n > 1 ? 's' : ''}</span>` : ''}</div>`;
// Farmer's phone and address, shown to customers
const fmtPhone = (p) => String(p || '').replace(/^(\+?88)?(01\d{3})(\d{6})$/, '$2-$3');
const farmerContact = (f) => `<p class="small farmer-contact"><span>📞 <a href="tel:${esc(f.phone)}">${esc(fmtPhone(f.phone))}</a></span><span>📍 ${esc(f.address)}</span></p>`;
const farmersBox = (lines, title) => { const g = byFarmer(lines); return `<div class="card farmers-box"><h3>${title}</h3>
  <p class="muted small">Your order comes from ${g.length} farmer${g.length > 1 ? 's' : ''}. Each one picks and packs their own items.</p>
  ${g.map(({ f, lines }) => `<div class="farmer-group">${farmerHead(f, lines.length)}<div class="farmer-items">${farmerContact(f)}</div><p class="small farmer-items">${lines.map((l) => `${esc(l.p.name)} × ${l.qty}`).join(', ')}</p>${f.about ? `<p class="muted small">${esc(f.about)}</p>` : ''}</div>`).join('')}</div>`; };
const reviewsOf = (pid) => S.reviews.filter((r) => r.pid === pid);
// Earlier versions of an edited review (newest first): the previous review stays visible under the new one
const oldVersions = (r) => (r.history || []).slice().reverse().map((h) => `<div class="review-old"><span class="muted small">Previous review · ${fdate(new Date(h.date))}</span> ${stars(h.rating)}${h.comment ? `<p>${esc(h.comment)}</p>` : ''}</div>`).join('');
// The farmers whose products are in an order, and whether each has delivered their part
const orderFarmers = (o) => [...new Set(o.items.map((i) => prod(i.pid)?.farmerId).filter(Boolean))];
const farmerDelivered = (o, fid) => (o.fdel && o.fdel[fid]) || (o.status === 'Delivered' ? true : null);
const avg = (list) => (list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0);
const visible = (p) => p.active && userOf(p.farmerId).active;
const cartCount = () => S.cart.reduce((n, i) => n + i.qty, 0);
const cartLines = () => S.cart.map((i) => ({ ...i, p: prod(i.pid) })).filter((i) => i.p);
const subtotal = () => cartLines().reduce((s, i) => s + i.p.price * i.qty, 0);
const BAD = ['fuck', 'shit', 'bitch', 'bastard', 'asshole', 'idiot', 'http://', 'https://', 'www.'];

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
// Page history, so the browser's back/forward arrows and the on-page Back button work
const stack = [{ name: 'home' }];
let pos = 0;
function show(route) {
  S.route = { ...route }; S.menu = false; S.confirmCancel = null;
  if (route.name !== 'orders' && route.name !== 'track') S.placed = null;
  if (route.name === 'track') S.trkPlay = true;
  render(); window.scrollTo(0, 0);
}
function go(name, id) {
  S.reviewEdit = null;
  stack.length = pos + 1; stack.push({ name, id }); pos++;
  try { history.pushState({ pos }, ''); } catch (e) { /* the on-page Back button still works */ }
  show({ name, id });
}
window.addEventListener('popstate', (e) => {
  const p = e.state && Number.isInteger(e.state.pos) ? e.state.pos : 0;
  if (stack[p]) { pos = p; show(stack[p]); }
});
const link = (label, route, id, cls = '') => `<a href="#" class="${cls}" data-a="go" data-r="${route}"${id !== undefined ? ` data-id="${esc(id)}"` : ''}>${label}</a>`;
const pic = (p, cls = '') => p.photo
  ? `<div class="pimg ${cls}" style="background-image:url('${p.photo}')"></div>`
  : `<div class="pimg ${cls}" style="background:${(E[p.img] || [0, '#e6efe6'])[1]}"><span>${(E[p.img] || ['🧺'])[0]}</span>${REMOTE[p.img] ? `<img class="remote" src="${REMOTE[p.img]}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}</div>`;
const stars = (v, count) => { const r = Math.round(v); return `<span class="stars">${'★'.repeat(r)}<span class="stars-off">${'★'.repeat(5 - r)}</span>${count !== undefined ? `<span class="muted small"> (${count})</span>` : ''}</span>`; };
const stockTag = (n) => n <= 0 ? '<span class="tag tag-red">Out of stock</span>' : n <= 5 ? `<span class="tag tag-amber">Only ${n} left</span>` : '<span class="tag tag-green">In stock</span>';
const payTag = (s) => `<span class="tag ${s === 'paid' ? 'tag-green' : s === 'pending' ? 'tag-amber' : 'tag-red'}">${s}</span>`;
const canBuy = () => !S.user || S.user.role === 'customer';

// Add / edit product form (used by farmers and by the admin)
function productForm(ed) {
  const owner = S.pform.id ? userOf(prod(S.pform.id).farmerId) : null;
  return `<form class="card form" data-f="product"><h3>${S.pform.id ? 'Edit product' : 'Add a new product'}${owner && S.user.role === 'admin' ? ` <span class="muted small">· ${esc(owner.farm)} (${esc(owner.name)})</span>` : ''}</h3><div class="form-grid">
    <label>Product name<input name="name" required value="${esc(ed.name)}"></label>
    <label>Category<select name="category">${CATS.map((c) => `<option ${ed.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
    <label>Price (৳)<input name="price" type="number" min="1" step="0.01" required value="${esc(ed.price)}"></label>
    <label>Sold per (unit)<input name="unit" required value="${esc(ed.unit)}" placeholder="kg, dozen, piece, 500 g"></label>
    <label>Stock quantity<input name="stock" type="number" min="0" step="1" required value="${esc(ed.stock)}"></label>
    <label>Photo <span class="muted small">(optional, max 2 MB)</span><input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label></div>
    <label>Description<textarea name="desc" rows="3">${esc(ed.desc)}</textarea></label>
    <div class="msg"></div><div class="row gap"><button class="btn">Save product</button><button type="button" class="btn btn-outline" data-a="pformClose">Cancel</button></div></form>`;
}

// Step-by-step explanation shown under the payment form
function howTo(o) {
  const mob = o.method === 'mobile', w = walletName(o.wallet);
  const steps = mob ? [
    ['📱', `Enter your ${w} number`, `The mobile number registered with your ${w} account.`],
    ['💬', 'Enter the OTP', `${w} sends a 6-digit code by SMS to prove the number is yours.`],
    ['🔑', `Enter your ${w} PIN`, `This authorises ${w} to send ${taka(o.total)} to Green Cart.`],
    ['✅', 'Payment confirmed', `${w} sends you a confirmation SMS with a transaction ID (TrxID), and your order starts its journey.`],
  ] : [
    ['💳', 'Enter your card details', 'Card number, name, expiry date and CVC from any Bangladeshi bank card.'],
    ['🏦', 'Your bank checks the card', 'The payment gateway (SSLCommerz in Bangladesh) sends the details to your bank securely.'],
    ['💬', 'Enter the bank OTP', 'Your bank sends a one-time code by SMS to the phone number linked to your card.'],
    ['✅', 'Payment confirmed', 'The money is taken from your card, you get a payment reference, and your order starts its journey.'],
  ];
  return `<section class="card howto"><h3>How ${mob ? `${esc(w)} payment` : 'card payment'} works</h3><ol class="tl">${steps.map(([ic, t, d]) => `<li class="done"><span class="dot">${ic}</span><div><strong>${esc(t)}</strong><p class="muted">${d}</p></div></li>`).join('')}</ol>
    <p class="muted small">Green Cart never sees or stores your full card number, OTP or PIN.</p></section>`;
}

// ---- account types: each has its own sign-in and create-account page ----
const ROLES = { customer: ['Customer', '🧺', 'Buy fresh produce and track your orders.'], farmer: ['Farmer', '🌾', 'List your products and manage stock and orders.'], admin: ['Admin', '🛠️', 'Manage accounts, listings, orders and reviews.'] };
const DEMO = { customer: 2, farmer: 3, admin: 1 };
const ADMIN_CODE = 'GREENCART-ADMIN';
function roleChooser(kind) {
  return `<div class="center" style="padding:8px 0 20px"><h1>${kind === 'login' ? 'Sign in' : 'Create account'}</h1><p class="muted">Choose your account type.</p></div>
    <div class="role-grid">${Object.entries(ROLES).map(([r, [t, icon, desc]]) => `<a href="#" class="card category-card role-card" data-a="go" data-r="${kind}" data-id="${r}">
      <span class="category-icon">${icon}</span>${t} ${kind === 'login' ? 'sign in' : 'account'}<small>${desc}</small></a>`).join('')}</div>
    <p class="center small" style="padding:20px 0">${kind === 'login' ? `New to Green Cart? ${link('Create an account', 'register')}` : `Already have an account? ${link('Sign in', 'login')}`}</p>`;
}

// ---- order logic (same rules as the real backend) ----
function cancelOrder(o) {
  o.items.forEach((i) => { const p = prod(i.pid); if (p) p.stock += i.qty; });
  o.pay = o.pay === 'paid' ? 'refunded' : 'cancelled';
  o.status = 'Cancelled';
}

// ---- delivery journey (demo simulation) ----
// Each step: icon, title, order status it puts the order in, simulated minutes after the order, demo seconds at 1x
const TRACK = [
  { icon: '🧾', title: 'Order placed', status: 'Pending', min: 0, dur: 3 },
  { icon: '✅', title: 'Order confirmed', status: 'Confirmed', min: 12, dur: 3 },
  { icon: '🧑‍🌾', title: 'Harvested and packed at the farm', status: 'Preparing', min: 600, dur: 5 },
  { icon: '⚖️', title: 'Quality check and labelling', status: 'Preparing', min: 660, dur: 3 },
  { icon: '🚚', title: 'On the way to the Dhaka hub', status: 'Dispatched', min: 720, dur: 10 },
  { icon: '🏬', title: 'Sorted at the Green Cart hub', status: 'Dispatched', min: 1020, dur: 4 },
  { icon: '🛵', title: 'Out for delivery', status: 'Dispatched', min: 1110, dur: 10 },
  { icon: '🏠', title: 'Delivered', status: 'Delivered', min: 1200, dur: 0 },
];
const LAST = TRACK.length - 1;
const RIDERS = [['Karim Mia', '01912-345678', 'Motorbike DHA-LA-12-3456'], ['Sumon Ahmed', '01815-223344', 'Motorbike DHA-HA-41-2209'], ['Rubel Hossain', '01711-908070', 'Cargo bicycle GC-07']];
const KM = {
  'Bogura': 200,
  'Rajshahi': 255,
  'Sylhet': 240,
  'Jashore': 165,
  'Bandarban': 320,
  'Cumilla': 100,
  'Narsingdi': 55,
  'Manikganj': 65,
  'Kushtia': 190,
  'Faridpur': 130,
  'Natore': 220,
  'Munshiganj': 40,
  'Rangpur': 300,
  'Gazipur': 40,
  'Narayanganj': 25,
  'Dinajpur': 330,
  'Tangail': 95,
  'Moulvibazar': 200,
  'Patuakhali': 320,
  'Barishal': 270,
  'Habiganj': 170,
  'Naogaon': 250,
  'Lalmonirhat': 350,
  'Mymensingh': 120,
  'Sirajganj': 140,
  'Satkhira': 320,
  'Chuadanga': 230,
  'Pabna': 160,
  'Meherpur': 260,
  'Narail': 200,
  'Magura': 185,
  'Gaibandha': 280,
  'Thakurgaon': 400,
  'Nilphamari': 370,
  'Rajbari': 120,
  'Kurigram': 360,
  'Chandpur': 110,
  'Khagrachari': 270,
  'Joypurhat': 240,
  'Rangamati': 310,
  'Jamalpur': 170,
  'Noakhali': 170,
  'Feni': 150,
  'Cox\'s Bazar': 400,
  'Chattogram': 250,
  'Panchagarh': 450,
  'Sherpur': 190,
  'Chapainawabganj': 300,
  'Kishoreganj': 140,
  'Netrokona': 160,
};
const LAST_MILE = 9;
function trk(o) {
  if (!o.trk) o.trk = { stage: Math.max(0, TRACK.findIndex((s) => s.status === o.status)), t: 0, rider: RIDERS[o.id % RIDERS.length], otp: String(1000 + ((o.id * 7919) % 9000)) };
  return o.trk;
}
function setStage(o, s) {
  const k = trk(o); k.stage = s; k.t = 0; o.status = TRACK[s].status;
  if (s === LAST && o.method === 'cod') o.pay = 'paid';
}
function journey(o) {
  const farmers = [...new Set(o.items.map((i) => prod(i.pid)?.farmerId).filter(Boolean))].map(userOf);
  const origins = [...new Set(farmers.map((f) => f.origin))];
  const list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const parts = o.address.split(',').map((x) => x.trim()).filter(Boolean);
  return { farmers, origins, farms: list(farmers.map((f) => f.farm)), people: list(farmers.map((f) => f.name.split(' ')[0])), from: list(origins),
    km: Math.max(...origins.map((x) => KM[x] || 180)), area: parts.length > 1 ? parts.slice(-2).join(', ') : o.address };
}
const simTime = (o, min) => new Date(o.date.getTime() + min * 60000);
const ftime = (d) => d.toLocaleString('en-GB', { weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
function stageText(o, i) {
  const j = journey(o), k = trk(o), [rider, rphone, vehicle] = k.rider, cod = o.method === 'cod', n = o.items.reduce((s, x) => s + x.qty, 0);
  return [
    `We received ${n} item${n > 1 ? 's' : ''} worth ${taka(o.total)}. ${cod ? 'You will pay in cash when it arrives.' : `Your ${o.method === 'mobile' ? walletName(o.wallet) : 'card'} payment is confirmed.`}`,
    `Green Cart checked the stock with ${esc(j.farms)} and booked a cold-chain van on the route to your area.`,
    `${esc(j.people)} pick${j.farmers.length > 1 ? '' : 's'} your produce early in the morning in ${esc(j.from)} and pack${j.farmers.length > 1 ? '' : 's'} it in ventilated, reusable crates.`,
    `Each item is weighed, checked for freshness and labelled with order #${o.id}. Anything that fails the check is replaced.`,
    `A temperature-controlled van carries your crate about ${j.km} km from ${esc(j.from)} to the Green Cart hub in Tejgaon, Dhaka.`,
    `Your crate is scanned, kept in the cold room and sorted onto the delivery route for ${esc(j.area)}.`,
    `${esc(rider)} (${esc(vehicle)}, ${esc(rphone)}) is bringing your order. Keep your delivery code <strong>${k.otp}</strong> ready.`,
    `Handed to ${esc(o.name)} at ${esc(o.address)}. Delivery code ${k.otp} verified${cod ? ` and ${taka(o.total)} collected in cash` : ''}.`,
  ][i];
}
function smsText(o, i) {
  const j = journey(o), k = trk(o);
  return { 0: `GreenCart: Order #${o.id} placed. Total ${taka(o.total)}. We will text you at every step.`,
    1: `GreenCart: Order #${o.id} is confirmed. Your farmers are getting it ready.`,
    4: `GreenCart: Order #${o.id} has left ${j.from} and is on its way to Dhaka.`,
    6: `GreenCart: ${k.rider[0]} is out to deliver order #${o.id}. Call ${k.rider[1]}. Your delivery code is ${k.otp}.`,
    7: `GreenCart: Order #${o.id} delivered. Thank you for buying from our farmers! Rate your products in My orders.` }[i];
}
// Position of the vehicle along the road, 0 (farm) to 100 (your door)
function vehPos(o) {
  const k = trk(o), f = TRACK[k.stage].dur ? Math.min(1, k.t / TRACK[k.stage].dur) : 1;
  return k.stage <= 3 ? 0 : k.stage === 4 ? 50 * f : k.stage === 5 ? 50 : k.stage === 6 ? 50 + 50 * f : 100;
}
const onLine = (p) => 8 + p * 0.84;
function liveText(o) {
  const k = trk(o), s = TRACK[k.stage], j = journey(o);
  if (k.stage === LAST) return `<span>🕒 ${ftime(simTime(o, s.min))}</span><span>Delivered</span>`;
  const f = Math.min(1, k.t / s.dur), now = simTime(o, s.min + (TRACK[k.stage + 1].min - s.min) * f);
  const left = Math.max(0, Math.ceil((TRACK[k.stage + 1].min - s.min) * (1 - f)));
  let where = `Next step in about ${left >= 60 ? Math.round(left / 60) + ' h' : left + ' min'}`;
  if (k.stage === 4) where = `🚚 ${Math.ceil(j.km * (1 - f))} km to the Dhaka hub · about ${Math.max(1, Math.round(left / 60))} h`;
  if (k.stage === 6) where = `🛵 ${Math.max(0.1, LAST_MILE * (1 - f)).toFixed(1)} km away · about ${Math.max(1, left)} min`;
  return `<span>🕒 Simulated time: ${ftime(now)}</span><span>${where}</span>`;
}
function paintLive(o) {
  const p = vehPos(o), k = trk(o), v = $('#trk-veh'), f = $('#trk-fill'), l = $('#trk-live'), b = $('#trk-bar');
  if (v) v.style.left = onLine(p) + '%';
  if (f) f.style.width = p + '%';
  if (l) l.innerHTML = liveText(o);
  if (b) b.style.width = (TRACK[k.stage].dur ? Math.min(100, (k.t / TRACK[k.stage].dur) * 100) : 100) + '%';
}
setInterval(() => {
  if (S.route.name !== 'track' || !S.trkPlay || S.user?.role !== 'customer') return;
  const o = S.orders.find((x) => x.id === S.route.id && x.userId === S.user.id);
  if (!o || o.status === 'Cancelled' || (prepaid(o) && o.pay !== 'paid')) return;
  const k = trk(o); if (k.stage >= LAST) return;
  k.t += 0.1 * S.trkSpeed;
  if (k.t >= TRACK[k.stage].dur) { setStage(o, k.stage + 1); render(); if (k.stage === LAST) toast(`Order #${o.id} has been delivered!`); }
  else paintLive(o);
}, 100);

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------
function navbar() {
  const u = S.user;
  return `<header class="navbar"><div class="container nav-inner">
    <a href="#" class="logo" data-a="go" data-r="home"><span class="logo-mark">🛒</span> Green<span>Cart</span></a>
    <form class="nav-search" data-f="search" role="search">
      <input name="q" placeholder="Search vegetables, fruits, rice…" aria-label="Search products"><button>Search</button>
    </form>
    <button class="nav-toggle" data-a="menu" aria-label="Menu">☰</button>
    <nav class="nav-links ${S.menu ? 'open' : ''}">
      ${link('Shop', 'shop')}
      ${u?.role === 'customer' ? link('My orders', 'orders') : ''}
      ${u?.role === 'farmer' ? link('Farmer dashboard', 'farmer') : ''}
      ${u?.role === 'admin' ? link('Admin dashboard', 'admin') : ''}
      ${u ? `${link(esc(u.name.split(' ')[0]) + "'s profile", 'profile')}<button class="link-btn" data-a="logout">Sign out</button>`
          : `${link('Sign in', 'login')}${link('Create account', 'register', undefined, 'btn btn-small')}`}
      ${canBuy() ? `<a href="#" class="cart-link" data-a="go" data-r="cart">Cart ${cartCount() ? `<span class="badge">${cartCount()}</span>` : ''}</a>` : ''}
    </nav></div></header>`;
}
function footer() {
  return `<footer class="footer"><div class="container footer-grid">
    <div><div class="logo"><span class="logo-mark">🛒</span> Green<span>Cart</span></div><p>Fresh produce from Bangladeshi farmers, delivered to your door.</p></div>
    <div><h4>Shop</h4>${link('All products', 'shop')}<a href="#" data-a="cat" data-id="Vegetables">Vegetables</a><a href="#" data-a="cat" data-id="Fruits">Fruits</a>${link('Sell on Green Cart', 'register', 'farmer')}</div>
    <div><h4>Help</h4>${link('Delivery &amp; payment', 'info', 'delivery')}${link('Return &amp; refund policy', 'info', 'returns')}${link('Contact us', 'info', 'contact')}</div>
    <div><h4>Company</h4>${link('About us', 'info', 'about')}${link('Terms &amp; conditions', 'info', 'terms')}${link('Privacy policy', 'info', 'privacy')}${link('Photo credits', 'info', 'credits')}</div>
  </div></footer>`;
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------
function card(p) {
  const rs = reviewsOf(p.id), f = userOf(p.farmerId), out = p.stock <= 0;
  return `<article class="card product-card">
    <a href="#" class="product-img" data-a="go" data-r="product" data-id="${p.id}">${pic(p)}</a>
    <div class="product-body">
      <div class="row between"><span class="muted small">${p.category}</span>${stockTag(p.stock)}</div>
      <h3><a href="#" data-a="go" data-r="product" data-id="${p.id}">${esc(p.name)}</a></h3>
      <p class="muted small">🧑‍🌾 ${esc(f.name)} · ${esc(f.farm)}, ${esc(f.origin)}</p>
      ${rs.length ? stars(avg(rs), rs.length) : ''}
      <div class="row between product-foot">
        <div class="price">${taka(p.price)} <span class="muted small">/ ${esc(p.unit)}</span></div>
        ${canBuy() ? `<button class="btn btn-small" data-a="add" data-id="${p.id}" ${out ? 'disabled' : ''}>${out ? 'Sold out' : 'Add'}</button>` : ''}
      </div></div></article>`;
}

const PAGES = {
  home() {
    const fresh = S.products.filter((p) => visible(p) && p.stock > 0).slice(-8).reverse();
    return `<section class="hero"><div>
        <p class="eyebrow">Straight from the farm</p>
        <h1>Fresh produce from Bangladeshi farmers, delivered to your door.</h1>
        <p>Buy vegetables, fruits, rice and dairy directly from the people who grow them. See where every item comes from before you order.</p>
        <div class="row gap">${link('Shop now', 'shop', undefined, 'btn btn-large')}${link('Sell your harvest', 'register', 'farmer', 'btn btn-outline btn-large')}</div>
      </div><div class="hero-art" aria-hidden="true">🥬🍅🥭<br>🥕🍆🍌</div></section>
      <section><h2>Shop by category</h2><div class="category-grid">
        ${CATS.map((c) => `<a href="#" class="card category-card" data-a="cat" data-id="${esc(c)}"><span class="category-icon">${CAT_ICON[c]}</span>${esc(c)}</a>`).join('')}</div></section>
      <section><div class="row between"><h2>Fresh this week</h2>${link('See all products →', 'shop')}</div>
        <div class="product-grid">${fresh.map(card).join('')}</div></section>
      <section class="steps">
        <div class="card step"><span>1</span><h3>Choose</h3><p>Browse products with price, origin and stock shown clearly.</p></div>
        <div class="card step"><span>2</span><h3>Order</h3><p>Pay with bKash or cash on delivery and get an order number.</p></div>
        <div class="card step"><span>3</span><h3>Track</h3><p>Watch your order travel from the farm, through our Dhaka hub, to your doorstep.</p></div></section>`;
  },

  shop() {
    const f = S.f;
    return `<div class="shop"><aside class="card filters"><h3>Filter</h3>
        <label>Search<input data-filter="q" value="${esc(f.q)}" placeholder="Product or farm name"></label>
        <label>Category<select data-filter="category"><option value="">All categories</option>${CATS.map((c) => `<option ${f.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <div class="row gap"><label>Min ৳<input type="number" min="0" data-filter="min" value="${esc(f.min)}"></label><label>Max ৳<input type="number" min="0" data-filter="max" value="${esc(f.max)}"></label></div>
        <label class="check"><input type="checkbox" data-filter="inStock" ${f.inStock ? 'checked' : ''}> In stock only</label>
        <button class="btn btn-outline btn-small" data-a="clearFilters">Clear filters</button></aside>
      <section><div class="row between wrap"><h1 id="shop-title">${esc(f.category || 'All products')}</h1>
        <label class="row gap sort">Sort by<select data-filter="sort">
          ${[['newest', 'Newest'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['name', 'Name A-Z'], ['rating', 'Top rated']].map(([v, l]) => `<option value="${v}" ${f.sort === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select></label></div><div id="results">${shopResults()}</div></section></div>`;
  },

  product() {
    const p = prod(S.route.id);
    if (!p || !visible(p)) return `<div class="center"><p class="alert alert-error">Product not found.</p>${link('Back to shop', 'shop')}</div>`;
    const f = userOf(p.farmerId), rs = reviewsOf(p.id).slice().reverse(), out = p.stock <= 0;
    return `<p class="small">${link('Shop', 'shop')} / <a href="#" data-a="cat" data-id="${esc(p.category)}">${esc(p.category)}</a> / ${esc(p.name)}</p>
      <div class="detail">${pic(p, 'detail-img')}<div>
        <h1>${esc(p.name)}</h1>
        ${rs.length ? stars(avg(rs), rs.length) : '<span class="muted small">No reviews yet</span>'}
        <p class="detail-price">${taka(p.price)} <span class="muted">/ ${esc(p.unit)}</span></p>
        ${stockTag(p.stock)}<p>${esc(p.desc)}</p>
        ${canBuy() ? `<div class="row gap"><input id="qty" class="qty" type="number" min="1" max="${p.stock || 1}" value="1" ${out ? 'disabled' : ''} aria-label="Quantity">
          <button class="btn btn-large" data-a="addQty" data-id="${p.id}" ${out ? 'disabled' : ''}>${out ? 'Out of stock' : 'Add to cart'}</button></div>` : ''}
        <div class="card farm-box"><h3>From the farm</h3><p>You receive this from <strong>${esc(f.name)}</strong> of <strong>${esc(f.farm)}</strong> · ${esc(f.origin)}</p>${farmerContact(f)}${f.about ? `<p class="muted">${esc(f.about)}</p>` : ''}</div>
      </div></div>
      <section><h2>Customer reviews</h2>
        ${rs.length ? '' : '<p class="muted">No reviews yet.</p>'}
        ${rs.map((r) => `<div class="card review"><div class="row between"><strong>${esc(userOf(r.userId).name)}</strong><span class="muted small">${fdate(r.date)}${r.edited ? ' · edited' : ''}${S.user?.role === 'customer' && r.userId === S.user.id ? `<button type="button" class="link-btn review-edit" data-a="reviewEdit" data-id="${r.id}">Edit</button>` : ''}</span></div>${stars(r.rating)}${r.comment ? `<p>${esc(r.comment)}</p>` : ''}${oldVersions(r)}</div>`).join('')}
        ${S.user?.role === 'customer' ? (() => { const ed = S.reviewEdit && S.reviews.find((r) => r.id === S.reviewEdit && r.pid === p.id && r.userId === S.user.id);
          return `<form class="card form review-form" data-f="review" id="review-form"><h3>${ed ? 'Edit your review' : 'Write a review'}</h3>
          <p class="muted small">${ed ? 'Change your rating or comment and save. Your previous review stays visible under the new one.' : 'Share your experience to help other customers. Your earlier reviews stay, and you can edit any of them.'}</p>
          <label>Rating<select name="rating">${[5, 4, 3, 2, 1].map((n) => `<option value="${n}"${ed && ed.rating === n ? ' selected' : ''}>${n} star${n > 1 ? 's' : ''}</option>`).join('')}</select></label>
          <label>Comment (optional)<textarea name="comment" rows="3" maxlength="500">${ed ? esc(ed.comment) : ''}</textarea></label>
          <div class="msg"></div><div class="row gap"><button class="btn">${ed ? 'Save changes' : 'Submit review'}</button>${ed ? '<button type="button" class="link-btn" data-a="reviewCancel">Cancel</button>' : ''}</div></form>`; })()
        : !S.user ? `<p class="muted">${link('Sign in', 'login', 'customer')} as a customer to write a review.</p>` : ''}
      </section>`;
  },

  cart() {
    if (!canBuy()) return '<p class="center muted">The shopping cart is for customer accounts.</p>';
    const lines = cartLines();
    if (!lines.length) return `<div class="center"><h1>Your cart is empty</h1><p class="muted">Add some fresh produce to get started.</p>${link('Browse products', 'shop', undefined, 'btn')}</div>`;
    return `<h1>Your cart</h1><div class="two-col"><div>
      ${byFarmer(lines).map(({ f, lines }) => `<div class="cart-farmer">${farmerHead(f, lines.length)}</div>${lines.map(({ p, qty }) => `<div class="card cart-row">${pic(p, 'cartimg')}
        <div class="grow"><a href="#" data-a="go" data-r="product" data-id="${p.id}"><strong>${esc(p.name)}</strong></a>
          <p class="muted small">${taka(p.price)} / ${esc(p.unit)}</p><button class="link-btn danger" data-a="remove" data-id="${p.id}">Remove</button></div>
        <div class="stepper"><button data-a="qty" data-id="${p.id}" data-d="-1" ${qty <= 1 ? 'disabled' : ''} aria-label="Decrease quantity">−</button>
          <input value="${qty}" readonly aria-label="Quantity">
          <button data-a="qty" data-id="${p.id}" data-d="1" ${qty >= p.stock ? 'disabled' : ''} aria-label="Increase quantity">+</button></div>
        <strong class="line-total">${taka(p.price * qty)}</strong></div>`).join('')}`).join('')}
      </div><aside class="card summary"><h3>Order summary</h3>
        <div class="row between"><span>Subtotal</span><strong>${taka(subtotal())}</strong></div>
        <p class="muted small">Delivery charge is added at checkout.</p>
        <button class="btn btn-large full" data-a="go" data-r="checkout">${S.user ? 'Proceed to checkout' : 'Sign in to checkout'}</button>
        ${link('Continue shopping', 'shop', undefined, 'small')}</aside></div>`;
  },

  checkout() {
    const u = S.user, lines = cartLines();
    if (!lines.length) return PAGES.cart();
    return `<h1>Checkout</h1><form class="two-col" data-f="checkout"><div>
      <div class="card form"><h3>1. Contact and delivery</h3>
        <label>Full name<input name="name" required value="${esc(u.name)}"></label>
        <label>Mobile number<input name="phone" required value="${esc(u.phone || '')}" placeholder="01XXXXXXXXX" inputmode="tel"></label>
        <label>Delivery address<textarea name="address" required rows="3" placeholder="House, road, area, city">${esc(u.address || '')}</textarea></label></div>
      <div class="card form pay-opts"><h3>2. Payment method</h3>
        <label class="radio"><input type="radio" name="method" value="cod" checked><span><strong>Cash on Delivery</strong><br><span class="muted small">Pay in cash when your order arrives.</span></span></label>
        <div class="radio bkash-opt" style="flex-direction:column;gap:8px;cursor:default"><label class="row" style="gap:6px;align-items:flex-start;cursor:pointer;font-weight:400"><input type="radio" name="method" value="mobile" style="margin-top:5px"><span><strong><span class="bkash-logo">bKash</span></strong><br><span class="muted small">Pay from your bKash account. You confirm with an OTP and your bKash PIN.</span></span></label>
          <input type="hidden" name="wallet" value="bkash">
          <div class="bkash-box"><label>bKash account number<input name="wphone" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="${esc(u.phone || '')}" autocomplete="tel"></label>
            <p class="muted small" style="margin:6px 0 0">bKash sends a 6-digit OTP by SMS to this number after you click Place order.</p></div></div>
        <label class="radio"><input type="radio" name="method" value="card"><span><strong>Credit / Debit card</strong><br><span class="muted small">Bangladeshi bank cards: Eastern Bank, Trust Bank, Dhaka Bank, BRAC Bank, DBBL, The City Bank and other Bangladeshi banks. You confirm with your bank's OTP.</span></span></label></div>
      </div><aside class="card summary"><h3>3. Review your order</h3>
        ${byFarmer(lines).map(({ f, lines }) => `<p class="small" style="margin:10px 0 4px">🧑‍🌾 <strong>${esc(f.name)}</strong> <span class="muted">· ${esc(f.farm)}, ${esc(f.origin)}</span></p>${lines.map(({ p, qty }) => `<div class="row between small"><span>${esc(p.name)} × ${qty}</span><span>${taka(p.price * qty)}</span></div>`).join('')}`).join('')}<hr>
        <div class="row between"><span>Subtotal</span><span>${taka(subtotal())}</span></div>
        <div class="row between"><span>Delivery</span><span>${taka(FEE)}</span></div>
        <div class="row between total"><span>Total</span><span>${taka(subtotal() + FEE)}</span></div>
        <div class="msg"></div><button class="btn btn-large full">Place order</button>
        <p class="muted small">By placing this order you agree to our ${link('terms', 'info', 'terms')} and ${link('return policy', 'info', 'returns')}.</p></aside></form>`;
  },

  pay() {
    const o = S.orders.find((x) => x.id === S.route.id && x.userId === S.user.id);
    if (!o || !prepaid(o) || o.status === 'Cancelled' || o.pay === 'paid') return `<div class="center"><p class="muted">Nothing to pay for this order.</p>${link('Go to my orders', 'orders')}</div>`;
    const later = link('Pay later (your order is saved under My orders)', 'orders', undefined, 'small');
    const failed = o.pay === 'failed' ? '<p class="alert alert-error">The last payment attempt did not go through. Please check the details and try again.</p>' : '';
    if (o.method === 'mobile') {
      const w = o.wallet || 'bkash', [wn, wc] = WALLETS[w];
      return `<div class="narrow"><h1>Payment</h1>${paySteps(o, 0)}<form class="card form" data-f="walletpay"><h3>Pay ${taka(o.total)} for order #${o.id}</h3>
        <input type="hidden" name="id" value="${o.id}">
        <div class="card-face" style="background:${wc}"><span>Mobile banking</span><span class="brand-badge">${esc(wn)}</span></div>
        <input type="hidden" name="wallet" value="bkash">
        <label>${esc(wn)} account number<input name="wphone" required inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="${esc(o.wphone || o.phone)}"></label>
        <p class="muted small">We send a one-time code (OTP) by SMS to this number. Then you confirm with your ${esc(wn)} PIN.</p>
        ${failed}<div class="msg"></div>
        <button class="btn btn-large full">Send OTP</button>${later}</form>${howTo(o)}</div>`;
    }
    const b = o.brand || 'visa', amex = b === 'amex';
    const bank = o.bank || (b === 'nexus' ? 'Dutch-Bangla Bank (DBBL)' : b === 'amex' ? 'The City Bank' : '');
    return `<div class="narrow"><h1>Payment</h1>${paySteps(o, 0)}<form class="card form" data-f="cardpay"><h3>Pay ${taka(o.total)} for order #${o.id}</h3>
      <input type="hidden" name="id" value="${o.id}">
      <div class="card-face"><span>Credit / Debit card</span>${brandBadge(b)}</div>
      <label>Card type<select name="brand">${Object.entries(BRANDS).map(([k, [n]]) => `<option value="${k}" ${k === b ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Issuing bank<select name="bank" required><option value="">Choose your bank</option>${BANKS.map((n) => `<option ${n === bank ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label>Name on card<input name="holder" required autocomplete="cc-name" value="${esc(o.name)}"></label>
      <label>Card number<input name="num" required inputmode="numeric" autocomplete="cc-number" placeholder="${amex ? '3782 822463 10005' : '1234 5678 9012 3456'}" maxlength="23"></label>
      <div class="card-row2"><label>Expiry (MM/YY)<input name="exp" required inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5"></label>
        <label>CVC<input name="cvc" required inputmode="numeric" autocomplete="cc-csc" placeholder="${amex ? '4 digits' : '3 digits'}" maxlength="4"></label></div>
      <p class="demo-note">Preview test card: <strong>4111 1111 1111 1111</strong>, any future expiry, CVC 123 (Amex: 3782 822463 10005, CVC 1234).</p>
      ${failed}<div class="msg"></div>
      <button class="btn btn-large full">🔒 Continue to bank verification</button>${later}</form>${howTo(o)}</div>`;
  },

  verify() {
    const o = S.orders.find((x) => x.id === S.route.id && x.userId === S.user.id);
    if (!o || !prepaid(o) || o.status === 'Cancelled' || o.pay === 'paid' || !o.otpTo) return `<div class="center"><p class="muted">Nothing to verify for this order.</p>${link('Go to my orders', 'orders')}</div>`;
    const mob = o.method === 'mobile', who = mob ? walletName(o.wallet) : (o.bank || 'your bank');
    return `<div class="narrow"><h1>${mob ? 'Confirm payment' : 'Bank verification'}</h1>${paySteps(o, 1)}<form class="card form" data-f="verify"><h3>${esc(who)}</h3>
      <input type="hidden" name="id" value="${o.id}">
      <div class="row between small" style="background:var(--bg);border-radius:8px;padding:10px 12px"><span>Green Cart · order #${o.id}<br><span class="muted">${esc(methodLabel(o))}</span></span><strong>${taka(o.total)}</strong></div>
      <p>${mob ? `${esc(who)} sent a 6-digit code by SMS to <strong>${esc(maskPhone(o.otpTo))}</strong>.` : `${esc(who)} sent a 6-digit one-time password (OTP) by SMS to the mobile number linked to your card (<strong>${esc(maskPhone(o.otpTo))}</strong>). This is the 3-D Secure check every Bangladeshi bank uses for online card payments.`}</p>
      <label>OTP code<input name="otp" required inputmode="numeric" maxlength="6" placeholder="6-digit code" autocomplete="one-time-code" class="otp-in"></label>
      ${mob ? `<label>${esc(who)} PIN<input name="pin" type="password" required inputmode="numeric" maxlength="5" placeholder="4 or 5 digits" class="otp-in"></label>` : ''}
      <p class="demo-note">Preview: the OTP is <strong>${DEMO_OTP}</strong>${mob ? ' and any 4 or 5 digits work as the PIN. Never share your real PIN with anyone, including Green Cart.' : '.'}</p>
      <div class="msg"></div>
      <button class="btn btn-large full">${mob ? `Pay ${taka(o.total)}` : `Verify and pay ${taka(o.total)}`}</button>
      <div class="row between small"><button type="button" class="link-btn" data-a="resendOtp" data-id="${o.id}">Resend code</button><a href="#" data-a="go" data-r="pay" data-id="${o.id}">← Change ${mob ? 'number' : 'card'}</a></div>
    </form></div>`;
  },

  paid() {
    const o = S.orders.find((x) => x.id === S.route.id && x.userId === S.user.id);
    if (!o || o.pay !== 'paid') return `<div class="center"><p class="muted">No payment found for this order.</p>${link('Go to my orders', 'orders')}</div>`;
    return `<div class="narrow">${paySteps(o, 2)}<div class="card form" style="text-align:center">
      <div style="font-size:3.4rem;line-height:1">✅</div>
      <h1 style="color:var(--green-dark)">Payment successful</h1>
      <p class="alert alert-success">Thank you! We received <strong>${taka(o.total)}</strong> for order <strong>#${o.id}</strong>.</p>
      <div style="text-align:left">
        <div class="row between small"><span class="muted">Order</span><strong>#${o.id}</strong></div><hr>
        <div class="row between small"><span class="muted">Amount paid</span><strong>${taka(o.total)}</strong></div><hr>
        <div class="row between small"><span class="muted">Paid with</span><span>${esc(methodLabel(o))}</span></div><hr>
        ${o.bank ? `<div class="row between small"><span class="muted">Bank</span><span>${esc(o.bank)}</span></div><hr>` : ''}
        <div class="row between small"><span class="muted">${o.method === 'mobile' ? 'Transaction ID (TrxID)' : 'Payment reference'}</span><span class="mono">${esc(o.ref)}</span></div><hr>
        <div class="row between small"><span class="muted">Date</span><span>${fdate(new Date())}</span></div><hr>
        <div class="row between small"><span class="muted">Status</span><span class="tag tag-green">Paid</span></div>
      </div>
      <p class="muted small">A confirmation SMS has been sent to ${esc(o.phone)}.</p>
      ${link('🚚 Track my delivery', 'track', o.id, 'btn btn-large full')}
      ${link('Go to my orders', 'orders', undefined, 'btn btn-outline full')}
    </div></div>`;
  },

  orders() {
    const list = S.orders.filter((o) => o.userId === S.user.id).slice().reverse();
    const label = { pending: 'Payment pending', paid: 'Paid', failed: 'Payment failed', refunded: 'Refunded', cancelled: 'Not charged' };
    return `<h1>My orders</h1>
      ${S.placed ? `<p class="alert alert-success">Thank you! Your order number is <strong>#${S.placed}</strong>. You can follow its status on this page.</p>` : ''}
      ${list.length ? '' : `<p class="muted">You have not placed any orders yet. ${link('Start shopping', 'shop')}</p>`}
      ${list.map((o) => {
        const needsPay = prepaid(o) && ['pending', 'failed'].includes(o.pay) && o.status !== 'Cancelled';
        const cur = STEPS.indexOf(o.status);
        return `<article class="card order"><div class="row between wrap"><div><h3>Order #${o.id}</h3>
            <p class="muted small">Placed ${fdate(o.date)} · ${esc(methodLabel(o))} · ${label[o.pay]}</p></div><strong class="price">${taka(o.total)}</strong></div>
          ${o.status === 'Cancelled' ? '<p class="tag tag-red">Cancelled</p>' : `<ol class="tracker">${STEPS.map((s, i) => `<li class="${i <= cur ? 'done' : ''}">${s}</li>`).join('')}</ol>`}
          <ul class="order-items">${byFarmer(o.items.map((i) => ({ ...i, p: prod(i.pid) }))).map(({ f, lines }) => `<li class="order-farmer small">🧑‍🌾 From <strong>${esc(f.name)}</strong> <span class="muted">· ${esc(f.farm)}, ${esc(f.origin)} · 📞 ${esc(fmtPhone(f.phone))}</span>${farmerDelivered(o, f.id) ? ` <span class="tag tag-green">✓ Delivered${typeof farmerDelivered(o, f.id) === 'string' ? ' ' + fdate(new Date(farmerDelivered(o, f.id))) : ''}</span>` : o.status !== 'Cancelled' ? ' <span class="tag tag-amber">On the way</span>' : ''}</li>${lines.map(({ p, qty, price }) => `<li class="row between"><span>${esc(p.name)} × ${qty} <span class="muted small">(${esc(p.unit)})</span></span><span>${taka(price * qty)}</span></li>`).join('')}`).join('')}
            <li class="row between muted small"><span>Delivery</span><span>${taka(o.fee)}</span></li></ul>
          <p class="muted small">Deliver to: ${esc(o.name)}, ${esc(o.phone)}, ${esc(o.address)}</p>
          <div class="row gap wrap">
            ${needsPay ? `<a href="#" class="btn btn-small" data-a="go" data-r="pay" data-id="${o.id}">Pay now</a>` : ''}
            ${o.status !== 'Cancelled' && !needsPay ? link(o.status === 'Delivered' ? '🚚 View delivery journey' : '🚚 Track delivery live', 'track', o.id, 'btn btn-small') : ''}
            ${['Pending', 'Confirmed'].includes(o.status) ? (S.confirmCancel === o.id
              ? `<span class="small">Cancel this order?</span><button class="btn btn-small" data-a="cancelYes" data-id="${o.id}">Yes, cancel</button><button class="btn btn-outline btn-small" data-a="cancelNo">Keep order</button>`
              : `<button class="btn btn-outline btn-small" data-a="cancelAsk" data-id="${o.id}">Cancel order</button>`) : ''}
            ${o.status !== 'Cancelled' ? `<span class="small">⭐ Review: ${o.items.map((i) => link(esc(prod(i.pid).name), 'product', i.pid)).join(' · ')}</span>` : ''}
            ${o.status === 'Delivered' ? link('Problem with this order? See return policy', 'info', 'returns', 'small') : ''}
          </div></article>`;
      }).join('')}`;
  },

  track() {
    const o = S.orders.find((x) => x.id === S.route.id && x.userId === S.user.id);
    if (!o) return `<div class="center"><p class="alert alert-error">Order not found.</p>${link('Go to my orders', 'orders')}</div>`;
    if (o.status === 'Cancelled') return `<div class="center"><p class="alert alert-error">Order #${o.id} was cancelled, so there is no delivery to follow.</p>${link('Go to my orders', 'orders')}</div>`;
    const k = trk(o), st = k.stage, j = journey(o), p = vehPos(o), done = st === LAST;
    const waiting = prepaid(o) && o.pay !== 'paid';
    const moving = (st === 4 || st === 6) && S.trkPlay && !waiting;
    const veh = done ? '🎉' : st === 4 ? '<span class="flip">🚚</span>' : st === 6 ? '<span class="flip">🛵</span>' : st === 5 ? '📦' : st >= 2 ? '📦' : '🧾';
    const sms = TRACK.map((s, i) => i <= st ? [i, smsText(o, i)] : null).filter((x) => x && x[1]);
    const nodes = [[0, '🌾', j.origins.length > 1 ? 'Farms' : esc(j.farmers[0]?.farm || 'Farm'), esc(j.from)], [50, '🏬', 'Dhaka hub', 'Tejgaon'], [100, '🏠', 'Your door', esc(j.area)]];
    return `${S.placed === o.id ? `<p class="alert alert-success">Thank you! Your order number is <strong>#${o.id}</strong>. Watch below how it travels from the farm to your door.</p>` : ''}
      <div class="trk-head"><div><h1>Delivery of order #${o.id}</h1><p class="muted small" style="margin:0">${esc(methodLabel(o))} · ${taka(o.total)} · to ${esc(o.name)}, ${esc(o.phone)}</p></div>
        ${link('All my orders', 'orders', undefined, 'btn btn-outline btn-small')}</div>
      <div class="trk-grid"><div>
        <section class="card">
          <div class="road" aria-label="Map of the delivery route">
            <div class="road-scene" aria-hidden="true">🌳🌾🌳🏘️🌳🌾🏢🏙️🌳🏢</div>
            <div class="road-line"><div class="road-fill" id="trk-fill" style="width:${p}%"></div></div>
            ${nodes.map(([at, ic, t, sub]) => `<div class="node ${p >= at ? 'done' : ''}" style="left:${onLine(at)}%"><i>${ic}</i><b>${t}</b><small>${sub}</small></div>`).join('')}
            <div class="veh ${moving ? 'moving' : ''}" id="trk-veh" style="left:${onLine(p)}%">${veh.startsWith('<') ? veh : `<span>${veh}</span>`}</div>
          </div>
          <div class="trk-live muted" id="trk-live">${liveText(o)}</div>
          <div class="trk-now"><div class="big">${TRACK[st].icon}</div><div class="grow">
            <span class="tag ${done ? 'tag-green' : 'tag-amber'}">Step ${st + 1} of ${TRACK.length} · status: ${o.status}</span>
            <h3 style="margin-top:6px">${TRACK[st].title}</h3><p>${stageText(o, st)}</p></div></div>
          ${done ? '' : `<div class="trk-bar"><div id="trk-bar" style="width:${TRACK[st].dur ? Math.min(100, (k.t / TRACK[st].dur) * 100) : 100}%"></div></div>`}
          ${waiting ? `<p class="alert alert-info">This order is waiting for online payment. The journey starts as soon as it is paid. ${link('Pay now', 'pay', o.id, 'btn btn-small')}</p>` : ''}
          ${done ? `<div class="proof"><div><b>🔐 ${k.otp}</b>Delivery code verified</div><div><b>${o.method === 'cod' ? '💵 ' + taka(o.total) : '💳 Prepaid'}</b>${o.method === 'cod' ? 'Cash collected by rider' : o.method === 'mobile' ? 'Paid by ' + esc(walletName(o.wallet)) : 'Paid by card'}</div><div><b>📸 Photo</b>Crate left with ${esc(o.name.split(' ')[0])}</div><div><b>♻️ Crate</b>Collected for reuse</div></div>
            <p class="small" style="margin-top:12px">Happy with your order? Rate it: ${o.items.map((i) => link(esc(prod(i.pid).name), 'product', i.pid)).join(' · ')}</p>` : ''}
          <div class="trk-controls">
            ${done ? '' : `<button class="btn btn-small" data-a="trkPlay">${S.trkPlay ? '⏸ Pause' : '▶ Play'}</button>`}
            ${done ? '' : [1, 2, 4].map((x) => `<button class="btn btn-outline btn-small ${S.trkSpeed === x ? 'on' : ''}" data-a="trkSpeed" data-id="${x}">${x}×</button>`).join('')}
            ${done || waiting ? '' : '<button class="btn btn-outline btn-small" data-a="trkSkip">⏭ Skip to delivered</button>'}
            ${waiting ? '' : '<button class="btn btn-outline btn-small" data-a="trkRestart">↺ Replay journey</button>'}
          </div>
        </section>
        <section class="card" style="margin-top:16px"><h3>Delivery timeline</h3><ol class="tl">
          ${TRACK.map((s, i) => `<li class="${i < st || done ? 'done' : i === st ? 'now' : 'todo'}"><span class="dot">${s.icon}</span><div>
            <strong>${s.title}</strong><span class="muted small">${i <= st ? ftime(simTime(o, s.min)) : 'Expected ' + ftime(simTime(o, s.min))}</span>
            ${i <= st ? `<p class="muted">${stageText(o, i)}</p>` : ''}</div></li>`).join('')}</ol></section>
      </div>
      <aside>${farmersBox(o.items.map((i) => ({ ...i, p: prod(i.pid) })), '🧑‍🌾 Your farmers')}<div class="phone"><div class="phone-screen"><div class="phone-head"><strong>Messages</strong>SMS updates to ${esc(o.phone)}</div>
        ${sms.map(([i, t], n) => `<div class="sms ${n === sms.length - 1 ? 'new' : ''}">${esc(t)}<time>${ftime(simTime(o, TRACK[i].min))}</time></div>`).join('')}
      </div></div><p class="muted small center" style="padding:10px 0 0">What the customer's phone receives at each step.</p></aside></div>`;
  },

  login() {
    const role = ROLES[S.route.id] ? S.route.id : null;
    if (!role) return roleChooser('login');
    const [title] = ROLES[role], others = Object.keys(ROLES).filter((r) => r !== role);
    return `<div class="narrow"><form class="card form" data-f="login"><h1>${title} sign in</h1>
      <input type="hidden" name="role" value="${role}">
      <label>Email<input type="email" name="email" required></label>
      <label>Password<input type="password" name="pw" required></label>
      <div class="msg"></div><button class="btn btn-large full">Sign in as ${title.toLowerCase()}</button>
      <p class="small">No ${title.toLowerCase()} account yet? ${link(`Create a ${title.toLowerCase()} account`, 'register', role)}</p>
      <p class="small muted">Not a ${title.toLowerCase()}? ${others.map((r) => link(`${ROLES[r][0]} sign in`, 'login', r)).join(' · ')}</p></form></div>`;
  },

  register() {
    const role = ROLES[S.route.id] ? S.route.id : null;
    if (!role) return roleChooser('register');
    const [title] = ROLES[role], others = Object.keys(ROLES).filter((r) => r !== role);
    return `<div class="narrow"><form class="card form" data-f="register"><h1>Create ${title.toLowerCase()} account</h1>
      <input type="hidden" name="role" value="${role}">
      <label>Full name<input name="name" required></label>
      <label>Email<input type="email" name="email" required></label>
      <label>Password <span class="muted small">(at least 8 characters)</span><input type="password" name="pw" required minlength="8"></label>
      <label>Mobile number<input name="phone" required placeholder="01XXXXXXXXX" inputmode="tel"></label>
      <label>${role === 'farmer' ? 'Farm address' : role === 'admin' ? 'Office address' : 'Delivery address'}<textarea name="address" required rows="2" placeholder="House, road, area, city"></textarea></label>
      ${role === 'farmer' ? `<label>Farm or supplier name<input name="farm" required></label>
        <label>Origin (district / area)<input name="origin" required placeholder="e.g. Bogura"></label>
        <label>About your farm <span class="muted small">(optional)</span><textarea name="about" rows="3"></textarea></label>` : ''}
      ${role === 'admin' ? `<label>Admin registration code<input name="code" required autocomplete="off"></label>
        <p class="alert alert-info small">Admin accounts need a secret code so that not just anyone can become an administrator. In this preview the code is <strong>${ADMIN_CODE}</strong>.</p>` : ''}
      <div class="msg"></div><button class="btn btn-large full">Create ${title.toLowerCase()} account</button>
      <p class="small">Already have a ${title.toLowerCase()} account? ${link(`${title} sign in`, 'login', role)}</p>
      <p class="small muted">Not a ${title.toLowerCase()}? ${others.map((r) => link(`Create ${ROLES[r][0].toLowerCase()} account`, 'register', r)).join(' · ')}</p></form></div>`;
  },

  profile() {
    const u = S.user, farmer = u.role === 'farmer';
    return `<div class="narrow"><h1>My profile</h1>
      <p class="muted">${esc(u.email)} · <span class="tag tag-green">${u.role}</span> · member since ${fdate(u.created)}</p>
      <form class="card form" data-f="profile"><h3>Personal details</h3>
        <label>Full name<input name="name" required value="${esc(u.name)}"></label>
        <label>Mobile number<input name="phone" required value="${esc(u.phone || '')}" placeholder="01XXXXXXXXX" inputmode="tel"></label>
        <label>${farmer ? 'Address' : 'Default delivery address'}<textarea name="address" required rows="2">${esc(u.address || '')}</textarea></label>
        ${farmer ? `<h3>Farm details <span class="muted small">(shown to customers)</span></h3>
          <label>Farm or supplier name<input name="farm" required value="${esc(u.farm)}"></label>
          <label>Origin (district / area)<input name="origin" required value="${esc(u.origin)}"></label>
          <label>About your farm<textarea name="about" rows="3">${esc(u.about || '')}</textarea></label>` : ''}
        <div class="msg"></div><button class="btn">Save changes</button></form>
      <form class="card form" data-f="password"><h3>Change password</h3>
        <label>Current password<input type="password" name="current" required></label>
        <label>New password <span class="muted small">(at least 8 characters)</span><input type="password" name="next" required minlength="8"></label>
        <div class="msg"></div><button class="btn btn-outline">Update password</button></form></div>`;
  },

  farmer() {
    const u = S.user, mine = S.products.filter((p) => p.farmerId === u.id).slice().reverse();
    const ids = new Set(mine.map((p) => p.id));
    const rows = [];
    S.orders.slice().reverse().forEach((o) => o.items.forEach((i) => { if (ids.has(i.pid)) rows.push({ o, i, p: prod(i.pid) }); }));
    const sold = rows.filter((r) => r.o.status !== 'Cancelled');
    const ed = S.pform ? (S.pform.id ? prod(S.pform.id) : { name: '', category: 'Vegetables', unit: 'kg', price: '', stock: '', desc: '' }) : null;
    return `<h1>Farmer dashboard</h1><p class="muted">${esc(u.farm)} · ${esc(u.origin)}</p>
      <form class="card form farmer-info" data-f="farmerinfo"><h3>Farmer details <span class="muted small">(customers see these on your products)</span></h3>
        <div class="form-grid">
          <label>Farmer name<input name="name" required value="${esc(u.name)}" autocomplete="name"></label>
          <label>Phone number<input name="phone" required value="${esc(u.phone || '')}" placeholder="01XXXXXXXXX" inputmode="tel" maxlength="14" autocomplete="tel"></label></div>
        <label>Farm address<textarea name="address" required rows="2" placeholder="Village, upazila, district">${esc(u.address || '')}</textarea></label>
        <div class="msg"></div><div><button class="btn">Save details</button></div></form>
      <div class="stat-grid">
        <div class="card stat"><span>Active listings</span><strong>${mine.filter((p) => p.active).length}</strong></div>
        <div class="card stat"><span>Low stock (5 or less)</span><strong>${mine.filter((p) => p.active && p.stock <= 5).length}</strong></div>
        <div class="card stat"><span>Units sold</span><strong>${sold.reduce((n, r) => n + r.i.qty, 0)}</strong></div>
        <div class="card stat"><span>Sales value</span><strong>${taka(sold.reduce((n, r) => n + r.i.qty * r.i.price, 0))}</strong></div></div>
      <div class="tabs"><button class="${S.ftab === 'products' ? 'active' : ''}" data-a="ftab" data-id="products">My products (${mine.length})</button>
        <button class="${S.ftab === 'orders' ? 'active' : ''}" data-a="ftab" data-id="orders">Orders for my products (${rows.length})</button></div>
      ${S.ftab === 'products' ? `
        ${ed ? productForm(ed)
          : '<button class="btn" data-a="pformNew">+ Add product</button>'}
        <div class="table-wrap card"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>
          ${mine.map((p) => `<tr class="${p.active ? '' : 'faded'}"><td><div class="row gap">${pic(p, 'thumb')}${esc(p.name)}</div></td><td>${esc(p.category)}</td><td>${taka(p.price)} / ${esc(p.unit)}</td>
            <td>${p.stock === 0 ? '<span class="tag tag-red">0</span>' : p.stock <= 5 ? `<span class="tag tag-amber">${p.stock}</span>` : p.stock}</td>
            <td>${p.active ? '<span class="tag tag-green">Active</span>' : '<span class="tag">Turned off</span>'}</td>
            <td class="actions"><button class="link-btn" data-a="pformEdit" data-id="${p.id}">Edit</button><button class="link-btn" data-a="toggleProduct" data-id="${p.id}">${p.active ? 'Turn off' : 'Turn on'}</button></td></tr>`).join('')
            || '<tr><td colspan="6" class="muted">You have no products yet. Add your first one above.</td></tr>'}
        </tbody></table></div>`
      : `<div class="table-wrap card"><table><thead><tr><th>Order</th><th>Date</th><th>Product</th><th>Qty</th><th>Amount</th><th>Order status</th><th>Your delivery</th></tr></thead><tbody>
          ${rows.map(({ o, i, p }, n) => `<tr><td>#${o.id}</td><td>${fdate(o.date)}</td><td>${esc(p.name)}</td><td>${i.qty} × ${esc(p.unit)}</td><td>${taka(i.qty * i.price)}</td>
            <td><span class="tag ${o.status === 'Cancelled' ? 'tag-red' : o.status === 'Delivered' ? 'tag-green' : 'tag-amber'}">${o.status}</span></td>
            <td>${o.status === 'Cancelled' ? '' : farmerDelivered(o, u.id) ? `<span class="tag tag-green">✓ Delivered${typeof farmerDelivered(o, u.id) === 'string' ? ' ' + fdate(new Date(farmerDelivered(o, u.id))) : ''}</span>`
              : prepaid(o) && o.pay !== 'paid' ? '<span class="muted small">Waiting for payment</span>'
              : rows.findIndex((r) => r.o === o) === n ? `<button class="btn btn-small" data-a="farmerDeliver" data-id="${o.id}">Mark delivered</button>` : ''}</td></tr>`).join('')
            || '<tr><td colspan="7" class="muted">No orders for your products yet.</td></tr>'}
        </tbody></table></div>`}`;
  },

  admin() {
    const t = S.atab, orders = S.orders.slice().reverse();
    const tabs = [['orders', 'Orders'], ['products', 'Listings'], ['users', 'Accounts'], ['payments', 'Payments'], ['reviews', 'Reviews']];
    const body = {
      orders: () => `<thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>
        ${orders.map((o) => `<tr><td>#${o.id}<br><span class="muted small">${fdate(o.date)}</span></td>
          <td>${esc(o.name)}<br><span class="muted small">${esc(o.phone)}<br>${esc(o.address)}</span></td>
          <td class="small">${o.items.map((i) => `<div>${esc(prod(i.pid).name)} × ${i.qty}</div>`).join('')}</td><td>${taka(o.total)}</td>
          <td>${o.method === 'card' ? 'Card' : o.method === 'mobile' ? esc(walletName(o.wallet)) : 'COD'}<br>${payTag(o.pay)}</td>
          <td>${o.status === 'Cancelled' ? '<span class="tag tag-red">Cancelled</span>' : `<select data-status="${o.id}" aria-label="Status of order ${o.id}">${[...STEPS, 'Cancelled'].map((s) => `<option ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`}</td></tr>`).join('')
          || '<tr><td colspan="6" class="muted">No orders yet.</td></tr>'}</tbody>`,
      products: () => `<thead><tr><th>Product</th><th>Farm</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>
        ${S.products.slice().reverse().map((p) => `<tr class="${p.active ? '' : 'faded'}"><td><div class="row gap">${pic(p, 'thumb')}${esc(p.name)}</div></td><td>${esc(userOf(p.farmerId).farm)}</td>
          <td>${taka(p.price)} / ${esc(p.unit)}</td><td>${p.stock}</td><td>${p.active ? '<span class="tag tag-green">Visible</span>' : '<span class="tag">Hidden</span>'}</td>
          <td class="actions"><button class="link-btn" data-a="pformEdit" data-id="${p.id}">Edit</button><button class="link-btn" data-a="toggleProduct" data-id="${p.id}">${p.active ? 'Hide listing' : 'Restore'}</button></td></tr>`).join('')}</tbody>`,
      users: () => `<thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th></th></tr></thead><tbody>
        ${S.users.slice().reverse().map((u) => `<tr class="${u.active ? '' : 'faded'}"><td>${esc(u.name)}${u.farm ? `<br><span class="muted small">${esc(u.farm)} · ${esc(u.origin)}</span>` : ''}</td>
          <td>${esc(u.email)}<br><span class="muted small">${esc(u.phone || '')}</span></td><td>${u.role}</td><td>${fdate(u.created)}</td>
          <td>${u.active ? '<span class="tag tag-green">Active</span>' : '<span class="tag tag-red">Deactivated</span>'}</td>
          <td class="actions">${u.id !== S.user.id ? `<button class="link-btn" data-a="toggleUser" data-id="${u.id}">${u.active ? 'Deactivate' : 'Activate'}</button>` : ''}</td></tr>`).join('')}</tbody>`,
      payments: () => `<thead><tr><th>Order</th><th>Customer</th><th>Method</th><th>Reference</th><th>Amount</th><th>Status</th></tr></thead><tbody>
        ${orders.map((o) => `<tr><td>#${o.id}</td><td>${esc(userOf(o.userId).name)}</td><td>${o.method === 'card' ? `${esc(brandName(o.brand))} card${o.bank ? ' · ' + esc(o.bank) : ''}` : o.method === 'mobile' ? esc(walletName(o.wallet)) : 'Cash on Delivery'}</td>
          <td class="small mono">${o.ref || '-'}</td><td>${taka(o.total)}</td><td>${payTag(o.pay)}</td></tr>`).join('')}</tbody>`,
      reviews: () => `<thead><tr><th>Product</th><th>Customer</th><th>Rating</th><th>Comment</th><th>Date</th><th></th></tr></thead><tbody>
        ${S.reviews.slice().reverse().map((r) => `<tr><td>${esc(prod(r.pid).name)}</td><td>${esc(userOf(r.userId).name)}</td><td>${stars(r.rating)}</td>
          <td>${r.comment ? esc(r.comment) : '<span class="muted">(no comment)</span>'}</td><td>${fdate(r.date)}</td>
          <td class="actions"><button class="link-btn danger" data-a="delReview" data-id="${r.id}">Remove</button></td></tr>`).join('')
          || '<tr><td colspan="6" class="muted">No reviews yet.</td></tr>'}</tbody>`,
    };
    return `<h1>Admin dashboard</h1><div class="stat-grid">
        <div class="card stat"><span>Customers</span><strong>${S.users.filter((u) => u.role === 'customer').length}</strong></div>
        <div class="card stat"><span>Farmers</span><strong>${S.users.filter((u) => u.role === 'farmer').length}</strong></div>
        <div class="card stat"><span>Orders (pending)</span><strong>${S.orders.length} (${S.orders.filter((o) => o.status === 'Pending').length})</strong></div>
        <div class="card stat"><span>Payments received</span><strong>${taka(S.orders.filter((o) => o.pay === 'paid').reduce((s, o) => s + o.total, 0))}</strong></div></div>
      <div class="tabs">${tabs.map(([k, l]) => `<button class="${t === k ? 'active' : ''}" data-a="atab" data-id="${k}">${l}</button>`).join('')}</div>
      ${t === 'products' && S.pform && S.pform.id ? productForm(prod(S.pform.id)) : ''}
      <div class="table-wrap card"><table>${body[t]()}</table></div>`;
  },

  info() {
    const pages = {
      about: ['About Green Cart', `<p>Green Cart is an online marketplace that connects farmers in Bangladesh directly with customers. Farmers list what they grow; customers see the price, the origin and the stock of every product and order in a few clicks.</p>
        <h2>How it works</h2><ul><li><strong>Customers</strong> browse the catalog, add items to the cart, check out and track their orders.</li><li><strong>Farmers</strong> manage their own listings, prices and stock from the farmer dashboard.</li><li><strong>Administrators</strong> look after accounts, listings, orders and reviews.</li></ul>`],
      returns: ['Return and refund policy', `<p>Fresh produce is perishable, so our return window is short. We want you to be happy with every order.</p>
        <h2>When you can ask for a return or refund</h2><ul><li>An item arrived damaged, spoiled or rotten.</li><li>You received the wrong item, or an item was missing.</li><li>The quantity or weight was clearly less than what you ordered.</li></ul>
        <h2>How to report a problem</h2><ol><li>Check your order when it is delivered.</li><li>Contact us within <strong>24 hours of delivery</strong> for fresh items, or within <strong>3 days</strong> for dry goods such as rice and honey.</li><li>Send your order number and a photo of the item.</li></ol>
        <h2>What we will do</h2><p>We replace the item on the next delivery or refund its price. bKash payments are refunded to the same bKash account; Cash on Delivery orders by mobile banking or bank transfer, normally within 7 working days.</p>
        <h2>Cancelling an order</h2><p>You can cancel an order yourself from My orders while it is Pending or Confirmed. A paid bKash order that is cancelled is refunded in full to the same bKash account.</p>
        <h2>What cannot be returned</h2><ul><li>Items reported after the time limits above.</li><li>Items stored incorrectly, used or partly consumed, unless already spoiled on arrival.</li><li>Change of mind on fresh items after delivery.</li></ul>`],
      delivery: ['Delivery and payment', `<h2>Delivery</h2><ul><li>A flat delivery charge of ${taka(FEE)} is added to each order and shown at checkout.</li><li>Follow each order under My orders: Pending → Confirmed → Preparing → Dispatched → Delivered.</li></ul><h2>How your order reaches you</h2><ol><li><strong>Confirmed</strong> - we check stock with the farm and book a cold-chain van.</li><li><strong>Harvested and packed</strong> - the farmer picks your produce in the morning and packs it in reusable crates.</li><li><strong>Quality check</strong> - every item is weighed, checked and labelled with your order number.</li><li><strong>Farm to Dhaka</strong> - a temperature-controlled van brings the crate to our hub in Tejgaon.</li><li><strong>Sorted at the hub</strong> - crates are kept cool and sorted by delivery area.</li><li><strong>Out for delivery</strong> - a rider brings it to your door. You get an SMS with the rider's name, phone and a 4-digit delivery code.</li><li><strong>Delivered</strong> - give the rider your code (and the cash for Cash on Delivery). The crate is collected for reuse.</li></ol>
        <h2>Payment methods</h2><ul><li><strong>Cash on Delivery</strong> - pay in cash when the order arrives.</li><li><strong>bKash</strong> - enter your bKash account number at checkout, then the OTP bKash sends by SMS and your bKash PIN. You get a transaction ID (TrxID) when the payment goes through.</li></ul>
        <h2>Payment security</h2><p>bKash payments are handled by bKash's own secure checkout. Green Cart never sees or stores your OTP or PIN; only the payment reference, amount and status are kept. All prices are in Bangladeshi taka (৳).</p>`],
      terms: ['Terms and conditions', `<h2>Accounts</h2><p>Give accurate information when you register and keep your password private. We may deactivate accounts that break these terms.</p>
        <h2>Products and prices</h2><p>Farmers are responsible for describing their products, prices and stock accurately. The price shown when you place an order is the price you pay.</p>
        <h2>Reviews</h2><p>Reviews must be honest and about a product you bought. Offensive, harmful or promotional content is not allowed and may be removed.</p>
        <h2>Prototype notice</h2><p>This website is a student project prototype.</p>`],
      privacy: ['Privacy policy', `<h2>What we collect</h2><p>Your name, email, phone number, delivery address and order history. Farmers also provide farm details that are shown publicly.</p>
        <h2>How we protect it</h2><ul><li>Passwords are stored only as a one-way hash.</li><li>bKash OTPs and PINs are handled by bKash and never stored on our servers.</li><li>Farmers can only see orders for their own products.</li></ul>`],
      credits: ['Photo credits', `<p>Photos of tomato, potato, brinjal, carrot, onion, garlic, cucumber, mango, banana, pineapple, watermelon, lemon, cabbage, ginger, button mushroom, green capsicum, red capsicum, yellow capsicum, sweet potato, beetroot, zucchini, leek, vine tomato, big salad tomato, seedless lime, papaya, pomegranate, sweet orange, mandarin, bangi melon, honeydew melon, avocado, red grapefruit, green apple, pear, fazli mango, kiwi, peach come from the Grocery Store Dataset by Marcus Klasson (MIT License, Copyright (c) 2019 Marcus Klasson), cropped and resized.</p><p>Photos of strawberry and passion fruit were supplied by the site owner.</p><p>The other photos are loaded from Wikimedia Commons:</p><ul><li>Green chili: <a href="https://commons.wikimedia.org/wiki/File:Green-chillies.jpg">Green-chillies.jpg</a> by Ravi Dwivedi (CC BY-SA 4.0)</li><li>Sweet pumpkin: <a href="https://commons.wikimedia.org/wiki/File:Vegetable_pumpkin.jpg">Vegetable pumpkin.jpg</a> by Luke (public-domain-image.com) (public domain)</li><li>Spinach: <a href="https://commons.wikimedia.org/wiki/File:Spinach_leaves.jpg">Spinach leaves.jpg</a> by Nillerdk (CC BY 3.0)</li><li>Broccoli: <a href="https://commons.wikimedia.org/wiki/File:Broccoli.jpg">Broccoli.jpg</a> by USDA, Lance Cheung (CC BY 2.0)</li><li>Sweet corn: <a href="https://commons.wikimedia.org/wiki/File:Corn_on_the_cob_(sweet_corn).jpg">Corn on the cob (sweet corn).jpg</a> by Carol Larvick, University of Nebraska-Lincoln Extension (CC0)</li><li>Green coconut: <a href="https://commons.wikimedia.org/wiki/File:Coconut_green.JPG">Coconut green.JPG</a> by Iaminfo (licence on the file page)</li><li>Rice: <a href="https://commons.wikimedia.org/wiki/File:WhiteRice.jpg">WhiteRice.jpg</a> by Sanjay Acharya (CC BY-SA 3.0)</li><li>Peanuts: <a href="https://commons.wikimedia.org/wiki/File:Peanuts_(Arachis_hypogaea)_-_in_shell%2C_shell_cracked_open%2C_shelled%2C_peeled.jpg">Peanuts (Arachis hypogaea) - in shell, shell cracked open, shelled, peeled.jpg</a> by Ivar Leidus (CC BY-SA 4.0)</li><li>Eggs: <a href="https://commons.wikimedia.org/wiki/File:Brown-eggs.jpg">Brown-eggs.jpg</a> by photos-public-domain.com (public domain)</li><li>Milk: <a href="https://commons.wikimedia.org/wiki/File:Glass_of_milk.jpg">Glass of milk.jpg</a> by Santeri Viinamäki (CC BY-SA 4.0)</li><li>Honey: <a href="https://commons.wikimedia.org/wiki/File:Runny_hunny.jpg">Runny hunny.jpg</a> by USDA Agricultural Research Service (public domain)</li></ul>`],
      contact: ['Contact us', `<p>We are happy to help with orders, returns or selling on Green Cart.</p><ul><li><strong>Email:</strong> support@greencart.example</li><li><strong>Phone:</strong> 01700-000000 (9 am - 8 pm, every day)</li><li><strong>Address:</strong> Green Cart, Dhaka, Bangladesh</li></ul><p class="muted small">Placeholder contact details.</p>`],
    };
    const [title, html] = pages[S.route.id] || pages.about;
    return `<article class="prose"><h1>${title}</h1>${html}</article>`;
  },
};

function shopResults() {
  const f = S.f, q = f.q.trim().toLowerCase();
  let list = S.products.filter((p) => visible(p)
    && (!q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || userOf(p.farmerId).farm.toLowerCase().includes(q))
    && (!f.category || p.category === f.category)
    && (f.min === '' || p.price >= Number(f.min)) && (f.max === '' || p.price <= Number(f.max))
    && (!f.inStock || p.stock > 0));
  const sorts = { newest: (a, b) => b.id - a.id, price_asc: (a, b) => a.price - b.price, price_desc: (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name), rating: (a, b) => avg(reviewsOf(b.id)) - avg(reviewsOf(a.id)) };
  list.sort(sorts[f.sort]);
  return list.length
    ? `<p class="muted small">${list.length} product${list.length === 1 ? '' : 's'}</p><div class="product-grid">${list.map(card).join('')}</div>`
    : '<p class="muted">No products match these filters. Try clearing some of them.</p>';
}

// Which pages need which role
const GUARD = { checkout: ['customer'], pay: ['customer'], verify: ['customer'], paid: ['customer'], orders: ['customer'], track: ['customer'], profile: ['customer', 'farmer', 'admin'], farmer: ['farmer'], admin: ['admin'] };
function render() {
  const need = GUARD[S.route.name];
  if (need && !S.user) { S.after = S.route; S.route = { name: 'login', id: need.length === 1 ? need[0] : undefined }; }
  else if (need && !need.includes(S.user.role)) S.route = { name: 'home' };
  const back = pos > 0 ? '<p><button class="link-btn" data-a="back">← Back</button></p>' : '';
  $('#app').innerHTML = navbar() + `<main class="container main">${back}${(PAGES[S.route.name] || PAGES.home)()}</main>` + footer();
}

// ---------------------------------------------------------------------------
// Actions (clicks)
// ---------------------------------------------------------------------------
function addToCart(id, qty) {
  const p = prod(id); if (!p || p.stock <= 0) return;
  const line = S.cart.find((i) => i.pid === id);
  if (line) line.qty = Math.min(line.qty + qty, p.stock); else S.cart.push({ pid: id, qty: Math.min(qty, p.stock) });
  toast(`${p.name} added to cart`);
}
function signIn(u) {
  S.user = u;
  const after = S.after; S.after = null;
  if (u.role === 'customer' && after) return go(after.name, after.id);
  go(u.role === 'admin' ? 'admin' : u.role === 'farmer' ? 'farmer' : 'home');
}
const ACT = {
  go: (id, el) => go(el.dataset.r, el.dataset.id === undefined ? undefined : (isNaN(el.dataset.id) ? el.dataset.id : Number(el.dataset.id))),
  cat: (id, el) => { S.f = { q: '', category: el.dataset.id, min: '', max: '', inStock: false, sort: 'newest' }; go('shop'); },
  back: () => { if (pos > 0) { pos--; show(stack[pos]); } },
  menu: () => { S.menu = !S.menu; $('.nav-links').classList.toggle('open', S.menu); },
  logout: () => { S.user = null; S.cart = []; toast('Signed out'); go('home'); },
  demo: (id) => signIn(userOf(id)),
  add: (id) => { addToCart(id, 1); const b = $('.cart-link'); if (b) b.innerHTML = `Cart <span class="badge">${cartCount()}</span>`; },
  addQty: (id) => { addToCart(id, Math.max(1, Math.floor(Number($('#qty').value)) || 1)); render(); },
  qty: (id, el) => { const l = S.cart.find((i) => i.pid === id); l.qty = Math.max(1, Math.min(l.qty + Number(el.dataset.d), prod(id).stock)); render(); },
  remove: (id) => { S.cart = S.cart.filter((i) => i.pid !== id); render(); },
  clearFilters: () => { S.f = { q: '', category: '', min: '', max: '', inStock: false, sort: 'newest' }; render(); },
  resendOtp: () => toast(`A new code has been sent. (Preview code: ${DEMO_OTP})`),
  pay: (id) => { const o = S.orders.find((x) => x.id === id); o.pay = 'paid'; o.ref = (o.method === 'mobile' ? '' : 'GC') + Math.random().toString(36).slice(2, 12).toUpperCase(); delete o.otpTo; trk(o); S.placed = id; go('paid', id); toast('Payment successful!'); },
  trkPlay: () => { S.trkPlay = !S.trkPlay; render(); },
  trkSpeed: (id) => { S.trkSpeed = id; render(); },
  trkSkip: () => { const o = S.orders.find((x) => x.id === S.route.id); setStage(o, LAST); render(); toast(`Order #${o.id} has been delivered!`); },
  trkRestart: () => { const o = S.orders.find((x) => x.id === S.route.id); setStage(o, 0); if (o.method === 'cod') o.pay = 'pending'; S.trkPlay = true; render(); },
  payFail: (id) => { S.orders.find((x) => x.id === id).pay = 'failed'; render(); },
  cancelAsk: (id) => { S.confirmCancel = id; render(); },
  cancelNo: () => { S.confirmCancel = null; render(); },
  cancelYes: (id) => { cancelOrder(S.orders.find((x) => x.id === id)); S.confirmCancel = null; toast('Order cancelled'); render(); },
  role: (id, el) => { const form = el.closest('form'); form.elements.role.value = el.dataset.id;
    form.querySelectorAll('.toggle button').forEach((b) => b.classList.toggle('active', b === el));
    form.querySelectorAll('.for-farmer').forEach((x) => (x.hidden = el.dataset.id !== 'farmer'));
    form.querySelectorAll('.for-customer').forEach((x) => (x.hidden = el.dataset.id === 'farmer')); },
  ftab: (id, el) => { S.ftab = el.dataset.id; render(); },
  atab: (id, el) => { S.atab = el.dataset.id; S.pform = null; render(); },
  pformNew: () => { S.pform = { id: null }; render(); },
  pformEdit: (id) => { S.pform = { id }; render(); window.scrollTo(0, 0); },
  pformClose: () => { S.pform = null; render(); },
  toggleProduct: (id) => { const p = prod(id); if (S.user.role === 'admin' || p.farmerId === S.user.id) { p.active = !p.active; render(); } },
  toggleUser: (id) => { const u = userOf(id); u.active = !u.active; render(); },
  reviewEdit: (id) => { S.reviewEdit = id; render(); const f = document.getElementById('review-form'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); f.elements.comment.focus(); } },
  reviewCancel: () => { S.reviewEdit = null; render(); },
  // A farmer marks their items in an order as delivered; when every farmer in the order has, the order is Delivered
  farmerDeliver: (id) => {
    const o = S.orders.find((x) => x.id === id);
    if (!o || o.status === 'Cancelled' || (prepaid(o) && o.pay !== 'paid')) return;
    o.fdel = { ...(o.fdel || {}), [S.user.id]: new Date().toISOString() };
    const all = orderFarmers(o).every((fid) => o.fdel[fid]);
    if (all) setStage(o, LAST);
    toast(all ? `Order #${o.id} is now delivered` : `Your items in order #${o.id} are marked delivered`); render();
  },
  delReview: (id) => { S.reviews = S.reviews.filter((r) => r.id !== id); toast('Review removed'); render(); },
};
// A photo that cannot load (no internet, or blocked) is removed so the illustration underneath shows
document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG' && e.target.classList.contains('remote')) e.target.remove(); }, true);

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.tagName === 'A') e.preventDefault();
  ACT[el.dataset.a](Number(el.dataset.id), el);
});

// Shop filters update the results without redrawing the inputs (so typing keeps focus)
document.addEventListener('input', (e) => {
  const key = e.target.dataset.filter; if (!key) return;
  S.f[key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  $('#results').innerHTML = shopResults();
  $('#shop-title').textContent = S.f.category || 'All products';
});

// Admin changes an order status
document.addEventListener('change', (e) => {
  const id = Number(e.target.dataset.status); if (!id) return;
  const o = S.orders.find((x) => x.id === id), status = e.target.value;
  if (status === 'Cancelled') { cancelOrder(o); toast(`Order #${id} cancelled, stock restored`); }
  else if (prepaid(o) && o.pay !== 'paid') toast('This order has not been paid yet, so it cannot move forward.');
  else { setStage(o, TRACK.findIndex((s) => s.status === status)); toast(`Order #${id} is now ${status}`); }
  render();
});

// ---------------------------------------------------------------------------
// Forms
// ---------------------------------------------------------------------------
const say = (form, text, ok) => { $('.msg', form).innerHTML = `<p class="alert ${ok ? 'alert-success' : 'alert-error'}">${esc(text)}</p>`; };
const FORMS = {
  search(d) { S.f = { q: d.q.trim(), category: '', min: '', max: '', inStock: false, sort: 'newest' }; go('shop'); },

  login(d, form) {
    const u = S.users.find((x) => x.email === d.email.trim().toLowerCase());
    if (!u || u.pw !== d.pw) return say(form, 'Incorrect email or password.');
    if (u.role !== d.role) return say(form, `This is a ${u.role} account. Please use the ${u.role} sign-in page.`);
    if (!u.active) return say(form, 'This account has been deactivated. Please contact support.');
    signIn(u);
  },

  register(d, form) {
    const email = d.email.trim().toLowerCase(), name = d.name.trim(), farmer = d.role === 'farmer', admin = d.role === 'admin';
    if (name.length < 2) return say(form, 'Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say(form, 'Please enter a valid email address.');
    if (d.pw.length < 8) return say(form, 'Password must be at least 8 characters long.');
    if (!isPhone(d.phone.trim())) return say(form, 'Please enter a valid mobile number (01XXXXXXXXX).');
    if (d.address.trim().length < 10) return say(form, 'Please enter your full address (house, road, area, city).');
    if (farmer && d.farm.trim().length < 2) return say(form, 'Please enter your farm or supplier name.');
    if (farmer && d.origin.trim().length < 2) return say(form, 'Please enter where your products come from (e.g. Bogura).');
    if (admin && d.code.toUpperCase().replace(/[^A-Z0-9]/g, '') !== ADMIN_CODE.replace(/[^A-Z0-9]/g, '')) return say(form, `The admin registration code is not correct. Type ${ADMIN_CODE}`);
    if (S.users.some((u) => u.email === email)) return say(form, 'An account with this email already exists.');
    const u = { id: S.nextId.user++, name, email, pw: d.pw, role: admin ? 'admin' : farmer ? 'farmer' : 'customer', phone: d.phone.trim(), address: d.address.trim(), active: true, created: new Date() };
    if (farmer) Object.assign(u, { farm: d.farm.trim(), origin: d.origin.trim(), about: d.about.trim() });
    S.users.push(u); toast('Account created'); signIn(u);
  },

  farmerinfo(d, form) {
    const u = S.user;
    if (d.name.trim().length < 2) return say(form, 'Please enter the farmer name.');
    if (!isPhone(d.phone.trim())) return say(form, 'Please enter a valid phone number (01XXXXXXXXX).');
    if (d.address.trim().length < 10) return say(form, 'Please enter the full farm address (village, upazila, district).');
    Object.assign(u, { name: d.name.trim(), phone: d.phone.trim(), address: d.address.trim() });
    render(); toast('Farmer details saved');
  },

  profile(d, form) {
    const u = S.user;
    if (d.name.trim().length < 2) return say(form, 'Please enter your full name.');
    if (!isPhone(d.phone.trim())) return say(form, 'Please enter a valid mobile number (01XXXXXXXXX).');
    if (d.address.trim().length < 10) return say(form, 'Please enter your full address (house, road, area, city).');
    Object.assign(u, { name: d.name.trim(), phone: d.phone.trim(), address: d.address.trim() });
    if (u.role === 'farmer') {
      if (d.farm.trim().length < 2 || d.origin.trim().length < 2) return say(form, 'Please enter your farm name and origin.');
      Object.assign(u, { farm: d.farm.trim(), origin: d.origin.trim(), about: d.about.trim() });
    }
    render(); toast('Profile saved');
  },

  password(d, form) {
    if (d.current !== S.user.pw) return say(form, 'Your current password is incorrect.');
    if (d.next.length < 8) return say(form, 'New password must be at least 8 characters long.');
    S.user.pw = d.next; form.reset(); say(form, 'Password updated.', true);
  },

  checkout(d, form) {
    if (d.name.trim().length < 2) return say(form, 'Please enter the contact name.');
    if (!isPhone(d.phone.trim())) return say(form, 'Please enter a valid mobile number (01XXXXXXXXX).');
    if (d.address.trim().length < 10) return say(form, 'Please enter the full delivery address.');
    if (d.method === 'mobile' && !/^01[3-9]\d{8}$/.test((d.wphone || '').trim())) return say(form, 'Please enter your 11-digit bKash account number (01XXXXXXXXX).');
    const lines = cartLines();
    for (const { p, qty } of lines) {
      if (!visible(p)) return say(form, `${p.name} is no longer available. Please remove it from your cart.`);
      if (p.stock < qty) return say(form, p.stock === 0 ? `${p.name} is out of stock. Please remove it from your cart.` : `Only ${p.stock} of ${p.name} left in stock. Please reduce the quantity.`);
    }
    const sub = subtotal();
    const o = { id: S.nextId.order++, userId: S.user.id, name: d.name.trim(), phone: d.phone.trim(), address: d.address.trim(), date: new Date(),
      items: lines.map(({ p, qty }) => ({ pid: p.id, qty, price: p.price })), subtotal: sub, fee: FEE, total: sub + FEE, method: d.method, brand: d.method === 'card' ? d.brand : '', wallet: d.method === 'mobile' ? d.wallet : '', pay: 'pending', status: 'Pending', ref: '' };
    lines.forEach(({ p, qty }) => (p.stock -= qty));
    S.orders.push(o); S.cart = [];
    if (o.method === 'mobile') {
      o.wallet = 'bkash'; o.wphone = d.wphone.trim(); o.otpTo = o.wphone;
      toast(`bKash sent an OTP to ${maskPhone(o.wphone)}`);
      return go('verify', o.id);
    }
    if (o.method === 'card') { o.brand = 'visa'; return go('pay', o.id); }
    trk(o); S.placed = o.id; go('track', o.id);
  },

  cardpay(d, form) {
    const o = S.orders.find((x) => x.id === Number(d.id) && x.userId === S.user.id); if (!o) return;
    const num = d.num.replace(/[\s-]/g, ''), [mm, yy] = d.exp.split('/').map(Number), now = new Date();
    if (d.holder.trim().length < 2) return say(form, 'Please enter the name shown on the card.');
    if (!d.bank) return say(form, 'Please choose the bank that issued your card.');
    if (!/^\d{13,19}$/.test(num) || !luhn(num)) return say(form, 'Please enter a valid card number. Check for a mistyped digit.');
    if (!/^\d{2}\/\d{2}$/.test(d.exp) || mm < 1 || mm > 12 || new Date(2000 + yy, mm) <= now) return say(form, 'Please enter a valid expiry date that is not in the past.');
    if (!(d.brand === 'amex' ? /^\d{4}$/ : /^\d{3}$/).test(d.cvc)) return say(form, d.brand === 'amex' ? 'American Express cards have a 4-digit CVC.' : 'Please enter the 3-digit CVC from the back of your card.');
    o.brand = d.brand; o.bank = d.bank; o.last4 = num.slice(-4); o.otpTo = o.phone;
    toast(`${d.bank} sent an OTP to ${maskPhone(o.phone)}`);
    go('verify', o.id);
  },

  walletpay(d, form) {
    const o = S.orders.find((x) => x.id === Number(d.id) && x.userId === S.user.id); if (!o) return;
    const ph = d.wphone.trim();
    if (!/^01[3-9]\d{8}$/.test(ph)) return say(form, 'Please enter your 11-digit account number (01XXXXXXXXX).');
    o.wallet = d.wallet; o.wphone = ph; o.otpTo = ph;
    toast(`${walletName(o.wallet)} sent an OTP to ${maskPhone(ph)}`);
    go('verify', o.id);
  },

  verify(d, form) {
    const o = S.orders.find((x) => x.id === Number(d.id) && x.userId === S.user.id); if (!o) return;
    if (!/^\d{6}$/.test(d.otp.trim())) return say(form, 'Please enter the 6-digit code from the SMS.');
    if (d.otp.trim() !== DEMO_OTP) return say(form, 'That code is not correct. Check the SMS and try again, or tap Resend code.');
    if (o.method === 'mobile' && !/^\d{4,5}$/.test(d.pin || '')) return say(form, `Please enter your ${walletName(o.wallet)} PIN (4 or 5 digits).`);
    ACT.pay(o.id);
  },

  review(d, form) {
    const pid = S.route.id, comment = d.comment.trim();
    if (comment && (BAD.some((w) => comment.toLowerCase().includes(w)) || /<[^>]+>/.test(comment))) return say(form, 'Your comment contains words or links that are not allowed. Please edit it and try again.');
    const old = S.reviewEdit && S.reviews.find((r) => r.id === S.reviewEdit && r.userId === S.user.id && r.pid === pid);
    S.reviewEdit = null;
    if (old) {
      old.history = [...(old.history || []), { rating: old.rating, comment: old.comment, date: old.editedAt || old.date }];
      Object.assign(old, { rating: Number(d.rating), comment, edited: true, editedAt: new Date().toISOString() });
      render(); return toast('Your review has been updated. The previous one is kept below it.');
    }
    S.reviews.push({ id: S.nextId.review++, userId: S.user.id, pid, rating: Number(d.rating), comment, date: new Date() });
    render(); toast('Thank you for your review!');
  },

  product(d, form) {
    const price = Math.round(Number(d.price) * 100) / 100, stock = Number(d.stock), file = form.elements.photo.files[0];
    if (d.name.trim().length < 2) return say(form, 'Please enter the product name.');
    if (!d.unit.trim()) return say(form, 'Please enter the unit (e.g. kg, dozen, piece).');
    if (!(price > 0)) return say(form, 'Please enter a valid price in taka.');
    if (!Number.isInteger(stock) || stock < 0) return say(form, 'Stock quantity must be a whole number, 0 or more.');
    if (file && file.size > 2 * 1024 * 1024) return say(form, 'Photo is too large (2 MB maximum).');
    const save = (photo) => {
      const values = { name: d.name.trim(), category: d.category, unit: d.unit.trim(), price, stock, desc: d.desc.trim() };
      if (photo) values.photo = photo;
      if (S.pform.id) Object.assign(prod(S.pform.id), values);
      else S.products.push({ id: S.nextId.product++, farmerId: S.user.id, img: '', active: true, ...values });
      S.pform = null; render(); toast('Product saved');
    };
    if (!file) return save();
    const reader = new FileReader();
    reader.onload = () => save(reader.result);
    reader.onerror = () => say(form, 'Could not read that photo. Please try another one.');
    reader.readAsDataURL(file);
  },
};
document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-f]'); if (!form) return;
  e.preventDefault();
  const d = Object.fromEntries([...new FormData(form)].filter(([, v]) => typeof v === 'string'));
  FORMS[form.dataset.f](d, form);
});

// ---------------------------------------------------------------------------
// Saving: keep accounts, products, orders and reviews in this browser,
// so changes are still there after a refresh or when the page is opened again.
// ---------------------------------------------------------------------------
const SAVE_KEY = 'greencart-data-v1';
let skipSave = false;
function saveState() {
  if (skipSave) return;
  try {
    const products = S.products.map((p) => (p.photo && PHOTOS[p.img] === p.photo ? { ...p, photo: undefined } : p));
    localStorage.setItem(SAVE_KEY, JSON.stringify({ users: S.users, products, orders: S.orders, reviews: S.reviews, nextId: S.nextId, userId: S.user ? S.user.id : null, cart: S.cart }));
  } catch (e) { /* storage full or blocked: the site still works, it just won't remember */ }
}
function loadState() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (!d) return;
    const day = (x) => new Date(x);
    S.users = d.users.map((u) => ({ ...u, created: day(u.created) }));
    S.products = d.products.map((p) => ({ ...p, photo: p.photo || PHOTOS[p.img] }));
    S.orders = d.orders.map((o) => ({ ...o, date: day(o.date) }));
    S.reviews = d.reviews.map((r) => ({ ...r, date: day(r.date) }));
    S.products = S.products.filter((p) => {
      if (!REMOVED.includes(p.img)) return true;
      if (S.orders.some((o) => o.items.some((i) => i.pid === p.id))) { p.active = false; return true; } // kept hidden so old orders still show
      return false;
    });
    const seed = SEED_PRODUCTS.filter((p) => !REMOVED.includes(p.img));
    seed.forEach((sp) => { // add new shop products to data saved by an older version
      if (S.products.some((p) => p.img === sp.img)) return;
      const id = Math.max(d.nextId.product, ...S.products.map((p) => p.id + 1));
      S.products.push({ ...sp, id }); d.nextId.product = id + 1;
    });
    S.products.forEach((p) => {
      if (p.name === 'Himsagar Mango') Object.assign(p, { name: 'Mango', desc: 'Rajshahi mangoes: fibreless, very sweet, naturally ripened.' });
      if (p.name === 'Sagor Banana') Object.assign(p, { name: 'Banana', desc: 'Ripe bananas, sold by the dozen.' });
    });
    S.reviews = S.reviews.filter((r) => S.products.some((p) => p.id === r.pid));
    S.nextId = d.nextId; S.cart = (d.cart || []).filter((i) => S.products.some((p) => p.id === i.pid && p.active));
    S.user = d.userId ? S.users.find((u) => u.id === d.userId && u.active) || null : null;
  } catch (e) { /* bad saved data: start fresh */ }
}
const SEED_PRODUCTS = S.products.map((p) => ({ ...p }));
loadState();
const _render = render;
render = function () { _render(); saveState(); dbSoon(); };
window.addEventListener('pagehide', saveState);
setInterval(saveState, 3000);

// ---------------------------------------------------------------------------
// Database (MySQL): when the site is opened through the Green Cart server
// (cd backend, npm start, then http://localhost:5000), accounts, products, carts,
// orders, payments and reviews are loaded from MySQL and every change is saved back.
// Opened straight from the folder (double-clicking index.html), it works as before
// and keeps its data in this browser only.
// ---------------------------------------------------------------------------
const DB = { on: /^https?:$/.test(location.protocol), ready: false, busy: false, snap: null, timer: 0, token: '' };
try { DB.token = localStorage.getItem('greencart-token') || ''; } catch (e) { /* storage blocked */ }
function setToken(t) {
  DB.token = t || '';
  try { if (t) localStorage.setItem('greencart-token', t); else localStorage.removeItem('greencart-token'); } catch (e) { /* storage blocked */ }
}
async function api(path, body) {
  const r = await fetch('/api' + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(DB.token ? { Authorization: 'Bearer ' + DB.token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Could not reach the server. Please try again.'), { status: r.status });
  return j;
}
const plain = (x) => JSON.parse(JSON.stringify(x));
const snapshot = () => plain({ users: S.users, products: S.products, orders: S.orders, reviews: S.reviews, cart: S.user && S.user.role === 'customer' ? S.cart : null });

// Load everything from MySQL (what you see depends on who is signed in)
async function dbLoad() {
  const d = await api('/state'), day = (x) => new Date(x);
  S.users = d.users.map((u) => ({ ...u, created: day(u.created) }));
  S.products = d.products.map((p) => ({ ...p, photo: p.photo || PHOTOS[p.img] }));
  S.orders = d.orders.map((o) => ({ ...o, date: day(o.date) }));
  S.reviews = d.reviews.map((r) => ({ ...r, date: day(r.date) }));
  S.nextId = d.nextId;
  S.user = d.me ? userOf(d.me.id) || null : null;
  if (!S.user) setToken('');
  const saved = d.cart.filter((i) => S.products.some((p) => p.id === i.pid && p.active));
  if (S.user && S.user.role !== 'customer') S.cart = [];
  else if (S.user && saved.length) S.cart = saved; // a guest cart is kept when the saved cart is empty
  S.cart = S.cart.filter((i) => S.products.some((p) => p.id === i.pid && p.active));
  DB.snap = snapshot();
  if (DB.snap.cart) DB.snap.cart = saved; // so a guest cart gets saved to the account
}

// What changed since the last save: new records in full, changed records field by field
function changes(before, after) {
  const old = new Map(before.map((x) => [x.id, x])), list = [];
  after.forEach((x) => {
    const o = old.get(x.id);
    if (!o) return list.push({ ...x, _new: true });
    const c = {};
    Object.keys({ ...o, ...x }).forEach((k) => { if (JSON.stringify(x[k]) !== JSON.stringify(o[k])) c[k] = x[k] === undefined ? null : x[k]; });
    if (Object.keys(c).length) list.push({ id: x.id, ...c });
  });
  const gone = before.filter((x) => !after.some((y) => y.id === x.id)).map((x) => x.id);
  return { list, gone };
}
async function dbSync() {
  if (!DB.ready || DB.busy || !DB.token || !S.user) return;
  const now = snapshot(), was = DB.snap, body = {};
  ['users', 'products', 'orders', 'reviews'].forEach((k) => { const c = changes(was[k], now[k]); if (c.list.length || c.gone.length) body[k] = c; });
  if (now.cart && JSON.stringify(now.cart) !== JSON.stringify(was.cart)) body.cart = now.cart;
  if (!Object.keys(body).length) return;
  DB.busy = true;
  try {
    const r = await api('/sync', body);
    DB.snap = now;
    if (r.photos.length) { r.photos.forEach(([id, url]) => { const p = prod(id); if (p) p.photo = url; }); DB.snap = snapshot(); }
  } catch (e) {
    if (e.status >= 400 && e.status < 500) { toast(e.message); await dbLoad().catch(() => {}); _render(); }
    // no connection: it is tried again on the next save
  } finally { DB.busy = false; }
}
function dbSoon() { if (DB.ready) { clearTimeout(DB.timer); DB.timer = setTimeout(dbSync, 300); } }
setInterval(dbSync, 3000);
window.addEventListener('pagehide', () => { dbSync(); });

// Sign-in, registration and passwords are checked by the server (passwords are stored as bcrypt hashes)
const LOCAL = { login: FORMS.login, register: FORMS.register, password: FORMS.password, demo: ACT.demo, logout: ACT.logout };
async function signInWith(r) { setToken(r.token); await dbLoad(); signIn(userOf(r.user.id)); }
FORMS.login = function (d, form) {
  if (!DB.ready) return LOCAL.login(d, form);
  api('/auth/login', { email: d.email, pw: d.pw, role: d.role }).then(signInWith).catch((e) => say(form, e.message));
};
FORMS.register = function (d, form) {
  if (!DB.ready) return LOCAL.register(d, form);
  api('/auth/register', d).then((r) => { toast('Account created'); return signInWith(r); }).catch((e) => say(form, e.message));
};
FORMS.password = function (d, form) {
  if (!DB.ready) return LOCAL.password(d, form);
  api('/auth/password', { current: d.current, next: d.next }).then(() => { form.reset(); say(form, 'Password updated.', true); }).catch((e) => say(form, e.message));
};
ACT.demo = (id) => {
  if (!DB.ready) return LOCAL.demo(id);
  api('/auth/demo', { id }).then(signInWith).catch((e) => toast(e.message));
};
ACT.logout = () => {
  if (!DB.ready) return LOCAL.logout();
  dbSync().finally(() => { setToken(''); LOCAL.logout(); dbLoad().then(_render).catch(() => {}); });
};

if (DB.on) {
  dbLoad().then(() => { DB.ready = true; })
    .catch(() => { /* no Green Cart server here: keep the browser-only mode */ })
    .finally(() => render());
} else {
  render();
}
