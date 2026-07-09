export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type ProductInput = {
  name: string;
  price: number;
  description: string;
};
