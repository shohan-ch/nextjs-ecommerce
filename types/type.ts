export interface IColor {
  id: number;
  name: string;
  colorCode: string;
  status: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ISize {
  id: number;
  name: string;
  status: number;
  createdAt?: string;
  updatedAt?: string;
}
export interface ICategory {
  id: number;
  name: string;
  status?: number;
  createdAt?: string;
  updatedAt?: string;
}
export interface ISubCategory {
  id: number;
  categoryId: number;
  name: string;
  status?: number;
  createdAt?: string;
  updatedAt?: string;
  category?: {
    id: number;
    name: string;
  };
}
export interface IVariation {
  id: number;
  name: string;
  status?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IWeight {
  id: number;
  name: string;
  status?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IPiece {
  id: number;
  name: string;
  status?: number;
  createdAt?: string;
  updatedAt?: string;
}
