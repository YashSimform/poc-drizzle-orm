import { Injectable, NotFoundException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE_CONNECTION } from '../database/database.connection';
import * as schema from './schema';
import * as userSchema from '../users/schema';
import { eq } from 'drizzle-orm';

export class CreateContactDto {
  name: string;
  email?: string;
  phone?: string;
}

export class UpdateContactDto {
  name?: string;
  email?: string;
  phone?: string;
}

@Injectable()
export class ContactsService {
  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly database: NodePgDatabase<
      typeof schema & typeof userSchema
    >,
  ) {}

  async createContact(userId: number, createContactDto: CreateContactDto) {
    const [contact] = await this.database
      .insert(schema.contacts)
      .values({
        userId,
        name: createContactDto.name,
        email: createContactDto.email,
        phone: createContactDto.phone,
      })
      .returning();

    return contact;
  }

  async getContactsByUserId(userId: number) {
    return this.database.query.contacts.findMany({
      where: eq(schema.contacts.userId, userId),
      orderBy: (contacts, { desc }) => [desc(contacts.createdAt)],
    });
  }

  async getContactById(contactId: number, userId: number) {
    const contact = await this.database.query.contacts.findFirst({
      where: eq(schema.contacts.id, contactId),
    });

    if (!contact) {
      throw new NotFoundException('Contact not found');
    }

    if (contact.userId !== userId) {
      throw new NotFoundException('Contact not found');
    }

    return contact;
  }

  async updateContact(
    contactId: number,
    userId: number,
    updateContactDto: UpdateContactDto,
  ) {
    const contact = await this.getContactById(contactId, userId);

    if (contact.userId !== userId) {
      throw new NotFoundException('Contact not found');
    }

    const updateData: {
      name?: string;
      email?: string;
      phone?: string;
      updatedAt?: Date;
    } = {
      updatedAt: new Date(),
    };

    if (updateContactDto.name !== undefined) {
      updateData.name = updateContactDto.name;
    }
    if (updateContactDto.email !== undefined) {
      updateData.email = updateContactDto.email;
    }
    if (updateContactDto.phone !== undefined) {
      updateData.phone = updateContactDto.phone;
    }

    const [updatedContact] = await this.database
      .update(schema.contacts)
      .set(updateData)
      .where(eq(schema.contacts.id, contactId))
      .returning();

    return updatedContact;
  }

  async deleteContact(contactId: number, userId: number) {
    await this.getContactById(contactId, userId);

    await this.database
      .delete(schema.contacts)
      .where(eq(schema.contacts.id, contactId));

    return { message: 'Contact deleted successfully' };
  }
}
