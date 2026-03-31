export type ContentTaskStatus =
  | 'candidate'
  | 'selected'
  | 'waiting_design'
  | 'design_uploaded'
  | 'waiting_copy'
  | 'copy_ready'
  | 'approved'
  | 'published';

export type ContentTaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface ContentTask {
  id?: string;
  propertyCode: string;
  listingId?: string;
  status: ContentTaskStatus;
  priority: ContentTaskPriority;
  title?: string;
  brief?: string;
  notes?: string;
  captionDraft?: string;
  finalCaption?: string;
  copywriterNotes?: string;
  designerNotes?: string;
  designerUserId?: string;
  copywriterUserId?: string;
  dueDate?: string;
  assetIds: string[];
  activities?: ContentTaskActivity[];
  createdAt: string;
  updatedAt: string;
}

export interface ContentTaskActivity {
  id: string;
  type: string;
  message: string;
  actorUserId?: string;
  createdAt: string;
}
