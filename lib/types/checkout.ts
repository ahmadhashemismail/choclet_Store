export interface CheckoutItem {
  product_id: number;
  name: string;
  quantity: number;
  unit_price: number;
  image_url: string | null;
}

export interface checkout {
  id: number;
  account_id: number | null;
  user_Name: string;
  phone_Number: number;
  price: number;
  created_at: string | null;
  accepted: boolean | null;
  items: CheckoutItem[];
}
