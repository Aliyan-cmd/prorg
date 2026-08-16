export type WorkProgressPhase = 'FOUNDATION' | 'STRUCTURE' | 'ROOFING' | 'ELECTRICAL' | 'PLUMBING' | 'FINISHING' | 'LANDSCAPING' | 'HANDOVER';
export interface WorkProgress {
    id: string;
    projectId: string;
    phase: WorkProgressPhase;
    title: string;
    description?: string;
    plannedPercentage: number;
    actualPercentage: number;
    startDate?: string;
    endDate?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}
export interface CreateWorkProgressDto {
    projectId: string;
    phase: WorkProgressPhase;
    title: string;
    description?: string;
    plannedPercentage: number;
    actualPercentage?: number;
    startDate?: string;
    endDate?: string;
}
export type DocumentType = 'CONTRACT' | 'DRAWING' | 'PERMIT' | 'REPORT' | 'INVOICE' | 'SPECIFICATION' | 'PHOTO' | 'OTHER';
export interface Document {
    id: string;
    projectId: string;
    title: string;
    description?: string;
    type: DocumentType;
    fileUrl: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    uploadedById: string;
    createdAt: string;
    updatedAt: string;
}
export interface CreateDocumentDto {
    projectId: string;
    title: string;
    description?: string;
    type: DocumentType;
}
//# sourceMappingURL=progress.d.ts.map