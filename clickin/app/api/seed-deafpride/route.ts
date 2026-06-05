import { NextResponse } from 'next/server';
import { collection, addDoc, updateDoc, doc, setDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

const SHOP_ID = 'pQdM4km80PsOCRlcLk7l';

const MENU_ITEMS = [
  { name: "Veg Momos", description: "Steamed momos stuffed with vegetables", price: 80, category: "Veg", image: "🥟", stock: -1, available: true, isVeg: true },
  { name: "Chicken Momos", description: "Steamed momos filled with chicken", price: 100, category: "Non Veg", image: "🥟🍗", stock: -1, available: true, isVeg: false },
  { name: "Loaded Chicken Chips", description: "Lay’s chips loaded with chicken toppings", price: 110, category: "Snacks", image: "🍟🍗", stock: -1, available: true, isVeg: false },
  { name: "Shawarma", description: "Juicy chicken shawarma wrap", price: 120, category: "Non Veg", image: "🌯🍗", stock: -1, available: true, isVeg: false },
  { name: "Chicken Tawa Fry", description: "Spicy chicken cooked on tawa", price: 130, category: "Non Veg", image: "🍗🔥", stock: -1, available: true, isVeg: false },
  { name: "Ghee Rice with Chicken Gravy", description: "Ghee rice served with flavorful chicken gravy", price: 150, category: "Non Veg", image: "🍛🍗", stock: -1, available: true, isVeg: false },
  { name: "Chicken Biryani", description: "Hyderabadi style dum chicken biryani", price: 180, category: "Non Veg", image: "🍗🍚", stock: -1, available: true, isVeg: false },
  { name: "Alfaham Chicken Half", description: "Grilled alfaham chicken (half portion)", price: 200, category: "Non Veg", image: "🍗🔥", stock: -1, available: true, isVeg: false },
  { name: "Alfaham Chicken Full", description: "Grilled alfaham chicken (full portion)", price: 400, category: "Non Veg", image: "🍗🔥", stock: -1, available: true, isVeg: false },
  { name: "Chapathi with Chicken Gravy", description: "Soft chapathi served with chicken gravy", price: 100, category: "Non Veg", image: "🥙🍗", stock: -1, available: true, isVeg: false },
  { name: "Veg Cheese Sandwich", description: "Grilled sandwich with cheese and veggies", price: 80, category: "Veg", image: "🥪", stock: -1, available: true, isVeg: true },
  { name: "Chicken Cheese Sandwich", description: "Sandwich with chicken and melted cheese", price: 100, category: "Non Veg", image: "🥪🍗", stock: -1, available: true, isVeg: false },
  { name: "Passion Fruit Mojito", description: "Refreshing mojito with passion fruit flavor", price: 60, category: "Beverage", image: "🍹", stock: -1, available: true, isVeg: true },
  { name: "Falooda", description: "Sweet falooda (Strawberry / Mango / Kesari)", price: 70, category: "Dessert", image: "🍨", stock: -1, available: true, isVeg: true },
  { name: "Fresh Lemon Juice", description: "Freshly squeezed lemon juice", price: 30, category: "Beverage", image: "🍋", stock: -1, available: true, isVeg: true },
  { name: "Lassi", description: "Traditional yogurt-based drink", price: 50, category: "Beverage", image: "🥛", stock: -1, available: true, isVeg: true },
  { name: "Rose Milk", description: "Chilled rose flavored milk", price: 50, category: "Beverage", image: "🥛🌹", stock: -1, available: true, isVeg: true }
];

export async function GET() {
  try {
    const adminEmail = process.env.SUPER_ADMIN_EMAIL || "admin@clickin.co.in";
    const adminPass = process.env.SUPER_ADMIN_PASSWORD || "AdminClickin123!";
    
    // Auth as admin to bypass rules
    await signInWithEmailAndPassword(auth, adminEmail, adminPass);

    // Update shop cuisines
    await updateDoc(doc(db, "shops", SHOP_ID), {
      cuisineType: ["Biryani", "Fast Food", "Arabian", "Beverages", "Snacks"]
    });

    const menuRef = collection(db, "shops", SHOP_ID, "menu");
    const results = [];

    // Add items
    for (const item of MENU_ITEMS) {
      const docRef = await addDoc(menuRef, {
        ...item,
        shopId: SHOP_ID,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      results.push(docRef.id);
    }

    return NextResponse.json({ success: true, count: results.length, ids: results });
  } catch (error: any) {
    console.error("Seed error:", error);
    return NextResponse.json({ success: false, error: error?.message || "Unknown error" }, { status: 500 });
  }
}
