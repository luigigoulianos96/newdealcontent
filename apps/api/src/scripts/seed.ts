import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

import { ensureMongoConnection } from '../config/mongo';
import {
  ContentTaskModel,
  InstagramPostModel,
  ListingModel,
  UserModel,
  type UserDocument,
} from '../models';

interface SeedUser {
  email: string;
  fullName: string;
  role: 'admin' | 'content_creator' | 'designer' | 'copywriter';
  password: string;
}

const seedUsers: SeedUser[] = [
  {
    email: 'admin@newdeal.local',
    fullName: 'Admin User',
    role: 'admin',
    password: 'Admin123!',
  },
  {
    email: 'creator@newdeal.local',
    fullName: 'Content Creator',
    role: 'content_creator',
    password: 'Creator123!',
  },
  {
    email: 'designer@newdeal.local',
    fullName: 'Designer User',
    role: 'designer',
    password: 'Designer123!',
  },
  {
    email: 'copywriter@newdeal.local',
    fullName: 'Copywriter User',
    role: 'copywriter',
    password: 'Copy123!',
  },
];

async function upsertUsers(): Promise<Record<string, UserDocument>> {
  const usersByRole: Record<string, UserDocument> = {};

  for (const user of seedUsers) {
    const passwordHash = await bcrypt.hash(user.password, 10);
    const stored = await UserModel.findOneAndUpdate(
      { email: user.email },
      {
        $set: {
          fullName: user.fullName,
          role: user.role,
          isActive: true,
          passwordHash,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).exec();

    usersByRole[user.role] = stored;
  }

  return usersByRole;
}

async function upsertListings(): Promise<void> {
  const now = new Date();
  const listings = [
    {
      propertyCode: '4-653',
      title: 'Modern apartment in city center',
      location: 'Magnisia, Volos',
      url: 'https://www.newdealprime.gr/property/653/',
      price: 245000,
      category: 'ΠΩΛΗΣΗ',
      thumbnail: 'https://www.newdealprime.gr/images/properties/4-6530001.jpg',
      listingType: 'sale' as const,
      matchStatus: 'never_posted' as const,
    },
    {
      propertyCode: '3-677',
      title: 'Two-floor house with private garden',
      location: 'Magnisia, Volos, Metamorfosi',
      url: 'https://www.newdealprime.gr/property/677/',
      price: 250000,
      category: 'ΠΩΛΗΣΗ',
      thumbnail: 'https://www.newdealprime.gr/images/properties/3-677147.jpg',
      listingType: 'sale' as const,
      matchStatus: 'never_posted' as const,
    },
    {
      propertyCode: '1-689',
      title: 'Office for rent in prime location',
      location: 'Magnisia, Volos, Ag. Nikolaos',
      url: 'https://www.newdealprime.gr/property/689/',
      price: 470,
      category: 'ΕΝΟΙΚΙΑΣΗ',
      thumbnail: 'https://www.newdealprime.gr/images/properties/1-6891405.jpg',
      listingType: 'rent' as const,
      matchStatus: 'never_posted' as const,
    },
  ];

  for (const listing of listings) {
    await ListingModel.findOneAndUpdate(
      { propertyCode: listing.propertyCode },
      {
        $set: {
          ...listing,
          currency: 'EUR',
          isActive: true,
          importedAt: now,
          lastSeenAt: now,
          rawData: { source: 'seed' },
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).exec();
  }
}

async function upsertInstagramPosts(): Promise<void> {
  const now = Date.now();
  const posts = [
    {
      postId: 'seed_post_1',
      caption: 'Exclusive listing now live. Κωδ. 3-677.',
      extractedPropertyCodes: ['3-677'],
      publishedAt: new Date(now - 40 * 24 * 60 * 60 * 1000),
      mediaUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
      permalink: 'https://www.instagram.com/p/seed_post_1/',
      mediaType: 'image' as const,
    },
    {
      postId: 'seed_post_2',
      caption: 'Fresh rental opportunity. Code 1-689.',
      extractedPropertyCodes: ['1-689'],
      publishedAt: new Date(now - 2 * 24 * 60 * 60 * 1000),
      mediaUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858',
      permalink: 'https://www.instagram.com/p/seed_post_2/',
      mediaType: 'video' as const,
    },
  ];

  for (const post of posts) {
    await InstagramPostModel.findOneAndUpdate(
      { postId: post.postId },
      { $set: { ...post, rawData: { source: 'seed' } } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).exec();
  }
}

async function upsertContentTask(usersByRole: Record<string, UserDocument>): Promise<void> {
  const designerId = usersByRole.designer?._id;
  const copywriterId = usersByRole.copywriter?._id;

  if (!designerId || !copywriterId) {
    return;
  }

  await ContentTaskModel.findOneAndUpdate(
    { propertyCode: '4-653' },
    {
      $set: {
        propertyCode: '4-653',
        status: 'waiting_design',
        priority: 'medium',
        title: '4-653 - Modern apartment in city center',
        brief: 'Prepare carousel with highlights and neighborhood context.',
        notes: 'Use warm tones and minimal overlays.',
        captionDraft: 'Draft caption for listing 4-653.',
        finalCaption: '',
        designerUserId: designerId,
        copywriterUserId: copywriterId,
        assetIds: [],
      },
      $setOnInsert: {
        activities: [
          {
            type: 'task_created',
            message: 'Seed task created.',
            createdAt: new Date(),
          },
        ],
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).exec();
}

async function runSeed(): Promise<void> {
  await ensureMongoConnection();

  const usersByRole = await upsertUsers();
  await upsertListings();
  await upsertInstagramPosts();
  await upsertContentTask(usersByRole);

  console.info('Seed completed successfully.');
  console.info('Users:');
  for (const user of seedUsers) {
    console.info(`- ${user.role}: ${user.email} / ${user.password}`);
  }
}

runSeed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
