# Angular Migration Guide

If you move this frontend to Angular, keep the Node.js + MySQL backend exactly as-is and replace the React client with an Angular service layer that calls the REST API.

## Environment

Use one environment value:

```ts
export const environment = {
  production: false,
  apiBaseUrl: "http://localhost:4000/api",
};
```

## Core service pattern

Create:

- `auth.service.ts` for `/auth/*`
- `profile.service.ts` for `/profile*`
- `students.service.ts`, `finance.service.ts`, and the rest of the module APIs

Store:

- `ums_access_token`
- `ums_refresh_token`
- `ums_user`
- `ums_role`

## Example Angular service

```ts
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "../environments/environment";

@Injectable({ providedIn: "root" })
export class StudentsService {
  private readonly baseUrl = `${environment.apiBaseUrl}/students`;

  constructor(private http: HttpClient) {}

  list() {
    return this.http.get(this.baseUrl);
  }

  create(payload: unknown) {
    return this.http.post(this.baseUrl, payload);
  }

  update(id: string, payload: unknown) {
    return this.http.put(`${this.baseUrl}/${id}`, payload);
  }

  remove(id: string) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
```

## Interceptor

Add an HTTP interceptor that:

1. Reads `ums_access_token`
2. Sends `Authorization: Bearer <token>`
3. On `401`, calls `/auth/refresh`
4. Retries the failed request with the new token

## Route mapping

The React pages map directly to Angular feature modules:

- Students -> `/students`
- Admissions -> `/applications`
- Finance -> `/invoices`
- HR -> `/employees` and `/leave-requests`
- Library -> `/books/books` and `/issue-records/issue-records`
- Exams -> `/exams/schedule` and `/exams/results`
- Settings -> `/profile` and `/profile/password`

The important migration point is that Angular should talk to the REST API, not directly to the database.
