import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  UseGuards,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ContactsService,
  CreateContactDto,
  UpdateContactDto,
} from './contacts.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { CurrentUserPayload } from '../auth/decorators/current-user.decorator';

@Controller('contacts')
@UseGuards(JwtAuthGuard)
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  async createContact(
    @CurrentUser() user: CurrentUserPayload,
    @Body() createContactDto: CreateContactDto,
  ) {
    return this.contactsService.createContact(user.id, createContactDto);
  }

  @Get()
  async getContacts(@CurrentUser() user: CurrentUserPayload) {
    return this.contactsService.getContactsByUserId(user.id);
  }

  @Get(':id')
  async getContact(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.contactsService.getContactById(id, user.id);
  }

  @Put(':id')
  async updateContact(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateContactDto: UpdateContactDto,
  ) {
    return this.contactsService.updateContact(id, user.id, updateContactDto);
  }

  @Delete(':id')
  async deleteContact(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.contactsService.deleteContact(id, user.id);
  }
}
