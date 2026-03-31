import type { ContentTaskPriority, ContentTaskStatus } from '@newdeal/shared';
import { unlink } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { Types } from 'mongoose';

import { ensureMongoConnection } from '../../config/mongo';
import { normalizePropertyCode } from '../../utils/property-code';
import {
  AssetModel,
  ContentTaskModel,
  ListingModel,
  UserModel,
  type AssetDocument,
  type ContentTaskDocument,
  type ListingDocument,
  type UserDocument,
} from '../../models';
import type { AuthenticatedUser } from '../../types/auth';

interface CreateContentTaskInput {
  propertyCode: string;
  title?: string;
  brief?: string;
  notes?: string;
  priority?: ContentTaskPriority;
  status?: ContentTaskStatus;
  designerUserId?: string;
  copywriterUserId?: string;
}

interface UpdateContentTaskInput {
  title?: string;
  brief?: string;
  notes?: string;
  priority?: ContentTaskPriority;
  status?: ContentTaskStatus;
  captionDraft?: string;
  finalCaption?: string;
  copywriterNotes?: string;
  designerNotes?: string;
  designerUserId?: string;
  copywriterUserId?: string;
  dueDate?: string;
}

interface UploadedAssetInput {
  propertyCode: string;
  taskId: string;
  userId: string;
  mimeType?: string;
  url: string;
  originalName?: string;
  sizeBytes?: number;
}

const UPLOADS_DIR = 'uploads/content-tasks';

interface ContentTaskDetail {
  task: ContentTaskDocument;
  listing: Pick<ListingDocument, 'propertyCode' | 'title' | 'location' | 'price' | 'url'> | null;
  assets: AssetDocument[];
  assignedUsers: {
    designer?: Pick<UserDocument, '_id' | 'fullName' | 'email' | 'role'>;
    copywriter?: Pick<UserDocument, '_id' | 'fullName' | 'email' | 'role'>;
  };
}

const WORKFLOW_ORDER: ContentTaskStatus[] = [
  'candidate',
  'selected',
  'waiting_design',
  'design_uploaded',
  'waiting_copy',
  'copy_ready',
  'approved',
  'published',
];

function getNextAllowedStatuses(current: ContentTaskStatus): ContentTaskStatus[] {
  const index = WORKFLOW_ORDER.indexOf(current);
  if (index < 0 || index === WORKFLOW_ORDER.length - 1) {
    return [];
  }
  return [WORKFLOW_ORDER[index + 1]];
}

function isValidStatusTransition(current: ContentTaskStatus, next: ContentTaskStatus): boolean {
  if (current === next) {
    return true;
  }
  return getNextAllowedStatuses(current).includes(next);
}

function detectAssetType(mimeType?: string): 'image' | 'video' {
  if (mimeType?.startsWith('video/')) {
    return 'video';
  }
  return 'image';
}

async function ensureListingExists(propertyCode: string): Promise<ListingDocument> {
  const listing = await ListingModel.findOne({ propertyCode, isActive: true }).exec();
  if (!listing) {
    throw new Error(`Active listing with propertyCode "${propertyCode}" was not found.`);
  }
  return listing.toObject();
}

async function validateAssigneeRole(userId: string, expectedRole: 'designer' | 'copywriter'): Promise<void> {
  const user = await UserModel.findOne({ _id: userId, isActive: true }).select('role').lean().exec();
  if (!user) {
    throw new Error(`Assigned ${expectedRole} user was not found.`);
  }
  if (user.role !== expectedRole) {
    throw new Error(`Assigned user must have role "${expectedRole}".`);
  }
}

function buildTaskFilterForUser(user: AuthenticatedUser): Record<string, unknown> {
  if (user.role === 'admin' || user.role === 'content_creator') {
    return {};
  }
  if (user.role === 'designer') {
    return { designerUserId: user.id };
  }
  if (user.role === 'copywriter') {
    return { copywriterUserId: user.id };
  }
  return { _id: null };
}

async function appendTaskActivity(
  taskId: string,
  activity: { type: string; message: string; actorUserId?: string },
): Promise<void> {
  await ContentTaskModel.updateOne(
    { _id: taskId },
    {
      $push: {
        activities: {
          type: activity.type,
          message: activity.message,
          actorUserId: activity.actorUserId ? new Types.ObjectId(activity.actorUserId) : undefined,
          createdAt: new Date(),
        },
      },
    },
  ).exec();
}

export async function createContentTask(input: CreateContentTaskInput): Promise<ContentTaskDocument> {
  await ensureMongoConnection();

  const propertyCode = normalizePropertyCode(input.propertyCode);
  if (!propertyCode) {
    throw new Error('propertyCode is required.');
  }

  const listing = await ensureListingExists(propertyCode);

  if (input.designerUserId) {
    await validateAssigneeRole(input.designerUserId, 'designer');
  }
  if (input.copywriterUserId) {
    await validateAssigneeRole(input.copywriterUserId, 'copywriter');
  }

  const created = await ContentTaskModel.create({
    propertyCode,
    listingId: listing._id,
    status: input.status ?? 'candidate',
    priority: input.priority ?? 'medium',
    title: input.title?.trim() || undefined,
    brief: input.brief?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    designerUserId: input.designerUserId ? new Types.ObjectId(input.designerUserId) : undefined,
    copywriterUserId: input.copywriterUserId ? new Types.ObjectId(input.copywriterUserId) : undefined,
    assetIds: [],
    activities: [
      {
        type: 'task_created',
        message: `Task created for listing ${propertyCode}.`,
        createdAt: new Date(),
      },
    ],
  });

  return created.toObject();
}

export async function listContentTasks(
  user: AuthenticatedUser,
  options: { limit: number; status?: ContentTaskStatus; propertyCode?: string },
): Promise<ContentTaskDocument[]> {
  await ensureMongoConnection();

  const filter: Record<string, unknown> = buildTaskFilterForUser(user);
  if (options.status) {
    filter.status = options.status;
  }
  if (options.propertyCode) {
    filter.propertyCode = normalizePropertyCode(options.propertyCode);
  }

  return ContentTaskModel.find(filter).sort({ updatedAt: -1 }).limit(options.limit).lean().exec();
}

export async function getContentTaskDetail(taskId: string): Promise<ContentTaskDetail | null> {
  await ensureMongoConnection();

  const task = await ContentTaskModel.findById(taskId).lean().exec();
  if (!task) {
    return null;
  }

  const [listing, assets, users] = await Promise.all([
    ListingModel.findOne({ propertyCode: task.propertyCode })
      .select('propertyCode title location price url')
      .lean()
      .exec(),
    AssetModel.find({ contentTaskId: task._id }).sort({ createdAt: -1 }).lean().exec(),
    UserModel.find({
      _id: { $in: [task.designerUserId, task.copywriterUserId].filter(Boolean) },
    })
      .select('fullName email role')
      .lean()
      .exec(),
  ]);

  const designer = users.find(
    (user) => task.designerUserId && String(user._id) === String(task.designerUserId),
  );
  const copywriter = users.find(
    (user) => task.copywriterUserId && String(user._id) === String(task.copywriterUserId),
  );

  return {
    task,
    listing,
    assets,
    assignedUsers: {
      designer,
      copywriter,
    },
  };
}

export async function updateContentTask(
  taskId: string,
  input: UpdateContentTaskInput,
  actorUserId?: string,
): Promise<ContentTaskDocument | null> {
  await ensureMongoConnection();

  const current = await ContentTaskModel.findById(taskId).exec();
  if (!current) {
    return null;
  }

  if (input.status && !isValidStatusTransition(current.status, input.status)) {
    throw new Error(`Invalid status transition from "${current.status}" to "${input.status}".`);
  }

  if (input.designerUserId) {
    await validateAssigneeRole(input.designerUserId, 'designer');
  }
  if (input.copywriterUserId) {
    await validateAssigneeRole(input.copywriterUserId, 'copywriter');
  }

  const activityMessages: string[] = [];

  if (typeof input.title === 'string') {
    current.title = input.title.trim() || undefined;
    activityMessages.push('Title updated.');
  }
  if (typeof input.brief === 'string') {
    current.brief = input.brief.trim() || undefined;
    activityMessages.push('Brief updated.');
  }
  if (typeof input.notes === 'string') {
    current.notes = input.notes.trim() || undefined;
    activityMessages.push('Notes updated.');
  }
  if (typeof input.priority === 'string') {
    current.priority = input.priority;
    activityMessages.push(`Priority set to ${input.priority}.`);
  }
  if (typeof input.status === 'string') {
    current.status = input.status;
    activityMessages.push(`Status moved to ${input.status}.`);
  }
  if (typeof input.captionDraft === 'string') {
    current.captionDraft = input.captionDraft.trim() || undefined;
    activityMessages.push('Draft caption updated.');
  }
  if (typeof input.finalCaption === 'string') {
    current.finalCaption = input.finalCaption.trim() || undefined;
    activityMessages.push('Final caption updated.');
  }
  if (typeof input.copywriterNotes === 'string') {
    current.copywriterNotes = input.copywriterNotes.trim() || undefined;
    activityMessages.push('Copywriter notes updated.');
  }
  if (typeof input.designerNotes === 'string') {
    current.designerNotes = input.designerNotes.trim() || undefined;
    activityMessages.push('Designer notes updated.');
  }
  if (typeof input.designerUserId === 'string') {
    current.designerUserId = input.designerUserId ? new Types.ObjectId(input.designerUserId) : undefined;
    activityMessages.push('Designer assignment updated.');
  }
  if (typeof input.copywriterUserId === 'string') {
    current.copywriterUserId = input.copywriterUserId
      ? new Types.ObjectId(input.copywriterUserId)
      : undefined;
    activityMessages.push('Copywriter assignment updated.');
  }
  if (typeof input.dueDate === 'string') {
    const dueDate = input.dueDate.trim() ? new Date(input.dueDate) : undefined;
    if (dueDate && Number.isNaN(dueDate.getTime())) {
      throw new Error('dueDate must be a valid ISO date string.');
    }
    current.dueDate = dueDate;
    activityMessages.push('Due date updated.');
  }

  await current.save();

  for (const message of activityMessages) {
    await appendTaskActivity(taskId, {
      type: 'task_updated',
      message,
      actorUserId,
    });
  }

  return current.toObject();
}

export async function uploadContentTaskAsset(input: UploadedAssetInput): Promise<AssetDocument> {
  await ensureMongoConnection();

  const task = await ContentTaskModel.findById(input.taskId).exec();
  if (!task) {
    throw new Error('Task not found.');
  }

  const asset = await AssetModel.create({
    propertyCode: input.propertyCode,
    contentTaskId: new Types.ObjectId(input.taskId),
    type: detectAssetType(input.mimeType),
    url: input.url,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    uploadedByUserId: new Types.ObjectId(input.userId),
    metadata: {
      originalName: input.originalName,
    },
  });

  task.assetIds.push(asset._id);
  await task.save();

  await appendTaskActivity(task.id, {
    type: 'asset_uploaded',
    message: `Asset uploaded: ${input.originalName ?? 'file'}`,
    actorUserId: input.userId,
  });

  return asset.toObject();
}

export async function deleteContentTaskAsset(
  input: { taskId: string; assetId: string; actorUserId?: string },
): Promise<boolean> {
  await ensureMongoConnection();

  const task = await ContentTaskModel.findById(input.taskId).exec();
  if (!task) {
    throw new Error('Task not found.');
  }

  const asset = await AssetModel.findOne({ _id: input.assetId, contentTaskId: task._id }).exec();
  if (!asset) {
    return false;
  }

  if (asset.url.startsWith('/uploads/content-tasks/')) {
    const filename = basename(asset.url);
    const filePath = join(UPLOADS_DIR, filename);
    await unlink(filePath).catch(() => undefined);
  }

  await AssetModel.deleteOne({ _id: asset._id }).exec();
  await ContentTaskModel.updateOne(
    { _id: task._id },
    { $pull: { assetIds: asset._id } },
  ).exec();

  await appendTaskActivity(task.id, {
    type: 'asset_deleted',
    message: `Asset deleted: ${String(asset.metadata?.originalName ?? asset.url)}`,
    actorUserId: input.actorUserId,
  });

  return true;
}
