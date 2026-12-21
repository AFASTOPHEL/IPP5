import { Component, OnInit } from '@angular/core';
import { Contact } from '../contact';
import { ContactService } from '../contact.service';

@Component({
    selector: 'contact-list',
    standalone: false,
    templateUrl: './contact-list.component.html',
    styleUrls: ['./contact-list.component.css'],
    providers: [ContactService]
})
export class ContactListComponent implements OnInit {
    contacts: Contact[] = [];
    selectedContact: Contact | null = null;

    constructor(private contactService: ContactService) {}

    ngOnInit() {
        this.contactService.getContacts()
            .then((contacts: Contact[]) => {
                this.contacts = contacts.map((contact) => {
                    if (!contact.phone) {
                        contact.phone = {
                            mobile: '',
                            work: ''
                        };
                    }
                    return contact;
                });
            });
    }

    private getIndexOfContact = (contactId: string) => {
        return this.contacts.findIndex((contact) => {
            return contact._id === contactId;
        });
    }

    selectContact(contact: Contact | null) {
        this.selectedContact = contact
            ? structuredClone(contact)
            : null;
    }

    createNewContact() {
        var contact: Contact = {
            name: '',
            email: '',
            phone: {
                work: '',
                mobile: ''
            }
        };

        this.selectContact(contact);
    }

    deleteContact = (contactId: string) => {
        var idx = this.getIndexOfContact(contactId);

        if (idx !== -1) {
            this.contacts.splice(idx, 1);
            this.selectContact(null);
        }
    }

    addContact = (contact: Contact) => {
        this.contacts.push(contact);
        this.selectContact(contact);
    }

    updateContact = (contact: Contact) => {
        var idx = this.getIndexOfContact(contact._id!);

        if (idx !== -1) {
            this.contacts[idx] = contact;
            this.selectContact(contact);
        }
    }
}