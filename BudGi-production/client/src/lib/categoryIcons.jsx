import { 
  Coffee, ShoppingBag, Car, Home, 
  HeartPulse, FileText, Smartphone, DollarSign, Wallet,
  Plane, Tv, Shield, Scissors, Users, GraduationCap,
  Briefcase, Activity, Utensils
} from './icons';

// Map your database category strings to premium Lucide icons
export function getCategoryIcon(categoryName) {
  if (!categoryName) return Wallet;
  
  const normalized = categoryName.toLowerCase();

  if (normalized.includes('food') || normalized.includes('dining') || normalized.includes('swiggy') || normalized.includes('zomato')) return Utensils;
  if (normalized.includes('shopping') || normalized.includes('amazon') || normalized.includes('flipkart')) return ShoppingBag;
  if (normalized.includes('transport') || normalized.includes('uber') || normalized.includes('cab') || normalized.includes('ola')) return Car;
  if (normalized.includes('home') || normalized.includes('rent')) return Home;
  if (normalized.includes('health') || normalized.includes('medical') || normalized.includes('pharmacy')) return HeartPulse;
  if (normalized.includes('bills') || normalized.includes('utilities') || normalized.includes('electricity')) return FileText;
  if (normalized.includes('electronics')) return Smartphone;
  if (normalized.includes('income') || normalized.includes('salary') || normalized.includes('freelance')) return DollarSign;
  if (normalized.includes('travel') || normalized.includes('flight')) return Plane;
  if (normalized.includes('entertainment') || normalized.includes('movie') || normalized.includes('netflix')) return Tv;
  if (normalized.includes('insurance')) return Shield;
  if (normalized.includes('personal') || normalized.includes('salon')) return Scissors;
  if (normalized.includes('education') || normalized.includes('college')) return GraduationCap;
  if (normalized.includes('family') || normalized.includes('kids')) return Users;
  if (normalized.includes('business') || normalized.includes('work')) return Briefcase;
  if (normalized.includes('fitness') || normalized.includes('gym')) return Activity;

  return Wallet; // Fallback icon
}
