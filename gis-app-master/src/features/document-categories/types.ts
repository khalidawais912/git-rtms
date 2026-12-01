export interface DocumentCategoryNode {
  id: number;
  docCategoryName: string;
  parentId: number | null;
  level: 1 | 2 | 3;
  childCount: number;
  canAddChild: boolean;
  canDelete: boolean;
  usedOnPcivCount: number;
  isDocument?: boolean;
  requiredFor?: number | null;
  requiredForCodes?: string[] | null;
  requiredForName?: string | null;
  children: DocumentCategoryNode[];
}
