import { Component, Input } from '@angular/core';
import { Contact } from '../contact';
import { ContactService } from '../contact.service';

@Component({
    selector: 'contact-details',
    standalone: false,
    templateUrl: './contact-details.component.html',
    styleUrls: ['./contact-details.component.css']
})
export class ContactDetailsComponent {
    @Input() contact: Contact | null = null;
    @Input() createHandler!: (contact: Contact) => void;
    @Input() updateHandler!: (contact: Contact) => void;
    @Input() deleteHandler!: (id: string) => void;

    constructor(private contactService: ContactService) {}

    createContact(contact: Contact) {
        this.contactService.createContact(contact)
            .then((newContact: Contact) => {
                this.createHandler(newContact);
            })
            .catch(error => alert(error.error?.error || error.message));
    }

    updateContact(contact: Contact): void {
        this.contactService.updateContact(contact)
            .then((updatedContact: Contact) => {
                this.updateHandler(updatedContact);
            })
            .catch(error => alert(error.error?.error || error.message));
    }

    deleteContact(contactId: string): void {
        this.contactService.deleteContact(contactId)
            .then((deletedContactId: string) => {
                this.deleteHandler(deletedContactId);
            })
            .catch(error => alert(error.error?.error || error.message));
    }
}