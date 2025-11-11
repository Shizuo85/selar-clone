/**
 * Product Service Types and Interfaces
 */

export interface ProductFiles {
  coverImage?: Express.Multer.File;
  productFile?: Express.Multer.File;
}

export interface ProductFilters {
  search?: string;
  categoryId?: string;
  productType?: string;
  minPrice?: number;
  maxPrice?: number;
  sellerId?: string;
  sort?: string;
  order?: "ASC" | "DESC";
  page?: number;
  limit?: number;
}
