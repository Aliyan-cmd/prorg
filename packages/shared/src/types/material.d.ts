export type MaterialUnit = 'KG' | 'TON' | 'M3' | 'M2' | 'LM' | 'PIECE' | 'LITRE' | 'BAG' | 'ROLL' | 'BOX';
export type MaterialCategory = 'CONCRETE' | 'STEEL' | 'TIMBER' | 'BRICKS' | 'ELECTRICAL' | 'PLUMBING' | 'FINISHING' | 'EQUIPMENT' | 'SAFETY' | 'OTHER';
export interface Material {
    id: string;
    projectId: string;
    name: string;
    description?: string;
    category: MaterialCategory;
    unit: MaterialUnit;
    quantityOrdered: number;
    quantityDelivered: number;
    quantityUsed: number;
    unitCost: number;
    totalCost: number;
    supplier?: string;
    deliveryDate?: string;
    createdAt: string;
    updatedAt: string;
}
export interface CreateMaterialDto {
    projectId: string;
    name: string;
    description?: string;
    category: MaterialCategory;
    unit: MaterialUnit;
    quantityOrdered: number;
    unitCost: number;
    supplier?: string;
    deliveryDate?: string;
}
//# sourceMappingURL=material.d.ts.map