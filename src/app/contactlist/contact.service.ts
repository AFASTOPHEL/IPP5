import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Contact } from './contact';

@Injectable({
    providedIn: 'root'
})
export class ContactService {
    private APIUrl = '/v1/contact';

    constructor(private http: HttpClient) {}

    createContact(newContact: Contact): Promise<Contact> {
        return firstValueFrom(
            this.http.post<Contact>(this.APIUrl, newContact)
        );
    }

    getContacts(): Promise<Contact[]> {
        return firstValueFrom(
            this.http.get<Contact[]>(this.APIUrl)
        );
    }

    deleteContact(delContactId: string): Promise<string> {
        return firstValueFrom(
            this.http.delete<string>(this.APIUrl + '/' + delContactId)
        );
    }

    updateContact(putContact: Contact): Promise<Contact> {
        var putUrl = this.APIUrl + '/' + putContact._id;

        return firstValueFrom(
            this.http.put<Contact>(putUrl, putContact)
        );
    }
}