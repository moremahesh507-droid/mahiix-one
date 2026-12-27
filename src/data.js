export const INITIAL_PRODUCTS = [
  // 1. Grocery & Daily (15 Items)
  { id: 'P101', name: 'Aashirvaad Shudh Chakki Atta 5kg', category: 'Grocery & Daily', price: 245, stock: 18, gst: 0, barcode: '8901725101', expiry: '2027-03-15', icon: '🌾', image: '' },
  { id: 'P102', name: 'India Gate Basmati Rice 1kg', category: 'Grocery & Daily', price: 115, stock: 22, gst: 5, barcode: '8901725102', expiry: '2027-06-20', icon: '🍚', image: '' },
  { id: 'P103', name: 'Fortune Sunlite Sunflower Oil 1L', category: 'Grocery & Daily', price: 138, stock: 4, gst: 5, barcode: '8901725103', expiry: '2027-04-10', icon: '🌻', image: '' },
  { id: 'P104', name: 'Tata Sampann Toor Dal 1kg', category: 'Grocery & Daily', price: 175, stock: 14, gst: 0, barcode: '8901725104', expiry: '2027-05-01', icon: '🍲', image: '' },
  { id: 'P105', name: 'Tata Salt Iodized 1kg', category: 'Grocery & Daily', price: 28, stock: 35, gst: 0, barcode: '8901725105', expiry: '2028-01-01', icon: '🧂', image: '' },
  { id: 'P106', name: 'Madhur Pure Sugar 1kg', category: 'Grocery & Daily', price: 48, stock: 25, gst: 5, barcode: '8901725106', expiry: '2027-08-15', icon: '🍬', image: '' },
  { id: 'P107', name: 'Red Label Natural Care Tea 250g', category: 'Grocery & Daily', price: 140, stock: 12, gst: 5, barcode: '8901725107', expiry: '2027-02-28', icon: '🍵', image: '' },
  { id: 'P108', name: 'Nescafe Classic Coffee 50g', category: 'Grocery & Daily', price: 165, stock: 9, gst: 18, barcode: '8901725108', expiry: '2027-07-12', icon: '☕', image: '' },
  { id: 'P109', name: 'Maggi 2-Minute Masala Noodles 4-Pack', category: 'Grocery & Daily', price: 56, stock: 3, gst: 12, barcode: '8901725109', expiry: '2027-01-18', icon: '🍜', image: '' },
  { id: 'P110', name: 'Parle-G Gold Biscuits 250g', category: 'Grocery & Daily', price: 30, stock: 40, gst: 18, barcode: '8901725110', expiry: '2027-03-25', icon: '🍪', image: '' },
  { id: 'P111', name: 'Britannia Good Day Cashew 200g', category: 'Grocery & Daily', price: 40, stock: 20, gst: 18, barcode: '8901725111', expiry: '2027-04-14', icon: '🥠', image: '' },
  { id: 'P112', name: 'Everest Garam Masala 100g', category: 'Grocery & Daily', price: 88, stock: 15, gst: 5, barcode: '8901725112', expiry: '2027-09-10', icon: '🌶️', image: '' },
  { id: 'P113', name: 'Kissan Mixed Fruit Jam 200g', category: 'Grocery & Daily', price: 75, stock: 11, gst: 12, barcode: '8901725113', expiry: '2027-05-30', icon: '🍓', image: '' },
  { id: 'P114', name: 'Saffola Masala Oats 500g', category: 'Grocery & Daily', price: 185, stock: 8, gst: 12, barcode: '8901725114', expiry: '2027-06-11', icon: '🥣', image: '' },
  { id: 'P115', name: 'Haldiram Aloo Bhujia 200g', category: 'Grocery & Daily', price: 55, stock: 19, gst: 12, barcode: '8901725115', expiry: '2027-02-19', icon: '🥨', image: '' },

  // 2. Fridge & Cold (10 Items)
  { id: 'P201', name: 'Amul Taaza Toned Milk 1L', category: 'Fridge & Cold', price: 72, stock: 16, gst: 0, barcode: '8901725201', expiry: '2027-01-12', icon: '🥛', image: '' },
  { id: 'P202', name: 'Amul Pasteurised Butter 100g', category: 'Fridge & Cold', price: 58, stock: 14, gst: 12, barcode: '8901725202', expiry: '2027-03-05', icon: '🧈', image: '' },
  { id: 'P203', name: 'Amul Malai Paneer 200g', category: 'Fridge & Cold', price: 92, stock: 4, gst: 5, barcode: '8901725203', expiry: '2027-01-10', icon: '🧀', image: '' },
  { id: 'P204', name: 'Amul Masti Dahi Cup 400g', category: 'Fridge & Cold', price: 35, stock: 12, gst: 5, barcode: '8901725204', expiry: '2027-01-08', icon: '🍨', image: '' },
  { id: 'P205', name: 'Coca-Cola Soft Drink 750ml', category: 'Fridge & Cold', price: 45, stock: 24, gst: 28, barcode: '8901725205', expiry: '2027-04-22', icon: '🥤', image: '' },
  { id: 'P206', name: 'Sprite Lemon Drink 750ml', category: 'Fridge & Cold', price: 45, stock: 20, gst: 28, barcode: '8901725206', expiry: '2027-04-25', icon: '🍋', image: '' },
  { id: 'P207', name: 'Maaza Mango Drink 600ml', category: 'Fridge & Cold', price: 40, stock: 18, gst: 12, barcode: '8901725207', expiry: '2027-05-15', icon: '🥭', image: '' },
  { id: 'P208', name: 'Red Bull Energy Drink 250ml', category: 'Fridge & Cold', price: 125, stock: 10, gst: 28, barcode: '8901725208', expiry: '2027-08-30', icon: '⚡', image: '' },
  { id: 'P209', name: 'Real Mixed Fruit Juice 1L', category: 'Fridge & Cold', price: 110, stock: 9, gst: 12, barcode: '8901725209', expiry: '2027-03-19', icon: '🧃', image: '' },
  { id: 'P210', name: 'Bisleri Mineral Water 1L', category: 'Fridge & Cold', price: 20, stock: 48, gst: 18, barcode: '8901725210', expiry: '2027-09-01', icon: '💧', image: '' },

  // 3. Stationery (7 Items)
  { id: 'P301', name: 'Classmate Long Notebook 172 Pages', category: 'Stationery', price: 60, stock: 25, gst: 12, barcode: '8901725301', expiry: '2030-12-31', icon: '📓', image: '' },
  { id: 'P302', name: 'Reynolds Trimax Gel Pen Blue', category: 'Stationery', price: 50, stock: 30, gst: 18, barcode: '8901725302', expiry: '2029-12-31', icon: '🖊️', image: '' },
  { id: 'P303', name: 'Cello Butterflow Ball Pen Pack of 5', category: 'Stationery', price: 50, stock: 22, gst: 18, barcode: '8901725303', expiry: '2029-12-31', icon: '✒️', image: '' },
  { id: 'P304', name: 'Apsara Platinum Pencils Box (10)', category: 'Stationery', price: 65, stock: 15, gst: 12, barcode: '8901725304', expiry: '2030-12-31', icon: '✏️', image: '' },
  { id: 'P305', name: 'Fevicol MR Squeeze Bottle 100g', category: 'Stationery', price: 45, stock: 14, gst: 18, barcode: '8901725305', expiry: '2028-06-30', icon: '🧴', image: '' },
  { id: 'P306', name: 'Camlin Geometry Box Scholar', category: 'Stationery', price: 110, stock: 8, gst: 18, barcode: '8901725306', expiry: '2030-12-31', icon: '📐', image: '' },
  { id: 'P307', name: 'JK Copier A4 Paper Ream 500 Sheets', category: 'Stationery', price: 295, stock: 5, gst: 12, barcode: '8901725307', expiry: '2030-12-31', icon: '📄', image: '' },

  // 4. Home-use (8 Items)
  { id: 'P401', name: 'Surf Excel Matic Liquid 1L', category: 'Home-use', price: 215, stock: 11, gst: 18, barcode: '8901725401', expiry: '2028-04-10', icon: '🧺', image: '' },
  { id: 'P402', name: 'Vim Dishwash Gel Lemon 750ml', category: 'Home-use', price: 155, stock: 14, gst: 18, barcode: '8901725402', expiry: '2028-02-20', icon: '🍋', image: '' },
  { id: 'P403', name: 'Harpic Power Plus Toilet Cleaner 1L', category: 'Home-use', price: 192, stock: 9, gst: 18, barcode: '8901725403', expiry: '2028-05-12', icon: '🚽', image: '' },
  { id: 'P404', name: 'Lizol Disinfectant Floor Cleaner 1L', category: 'Home-use', price: 199, stock: 10, gst: 18, barcode: '8901725404', expiry: '2028-03-18', icon: '🧹', image: '' },
  { id: 'P405', name: 'Dettol Antiseptic Liquid 250ml', category: 'Home-use', price: 128, stock: 13, gst: 12, barcode: '8901725405', expiry: '2027-11-30', icon: '🩹', image: '' },
  { id: 'P406', name: 'Colgate Strong Teeth Paste 200g', category: 'Home-use', price: 105, stock: 19, gst: 18, barcode: '8901725406', expiry: '2027-10-15', icon: '🪥', image: '' },
  { id: 'P407', name: 'Dove Cream Beauty Bathing Bar (3x100g)', category: 'Home-use', price: 165, stock: 12, gst: 18, barcode: '8901725407', expiry: '2028-01-25', icon: '🧼', image: '' },
  { id: 'P408', name: 'Good Knight Gold Flash Refill', category: 'Home-use', price: 82, stock: 4, gst: 18, barcode: '8901725408', expiry: '2027-12-05', icon: '🦟', image: '' }
];

export const INITIAL_CUSTOMERS = [];
