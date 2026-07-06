# Banking Frontend - Angular Application

Angular application for managing banking clients with a modern, responsive user interface.

## Features

- **Client List View**: Display all clients in a responsive table
- **Create Client**: Form to add new clients with validation
- **Edit Client**: Update existing client information
- **Client Details**: View detailed information about a specific client
- **Delete Client**: Remove clients from the system
- **REST API Integration**: Communicates with SpringBoot backend
- **Form Validation**: Real-time validation with error messages
- **Responsive Design**: Works on desktop and mobile devices

## Project Structure

```
cd-banking-client-manager-web/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── client-list/
│   │   │   │   ├── client-list.component.ts
│   │   │   │   ├── client-list.component.html
│   │   │   │   └── client-list.component.css
│   │   │   ├── client-form/
│   │   │   │   ├── client-form.component.ts
│   │   │   │   ├── client-form.component.html
│   │   │   │   └── client-form.component.css
│   │   │   └── client-detail/
│   │   │       ├── client-detail.component.ts
│   │   │       ├── client-detail.component.html
│   │   │       └── client-detail.component.css
│   │   ├── services/
│   │   │   └── client.service.ts
│   │   ├── models/
│   │   │   └── client.model.ts
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.css
│   │   └── app.routes.ts
│   ├── main.ts
│   ├── index.html
│   ├── styles.css
│   └── favicon.ico
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
├── package.json
└── README.md
```

## Requirements

- Node.js 18+ and npm 9+
- Angular CLI 17+

## Setup

1. Navigate to the frontend directory:
   ```bash
   cd cd-banking-client-manager-web
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The application will be available at `http://localhost:4200`

## Development Server

Run `npm start` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Build

Run `npm run build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Application Routes

- `/` - Client list view
- `/create` - Create new client form
- `/edit/:id` - Edit existing client form
- `/detail/:id` - View client details

## Components

### ClientListComponent
- Displays all clients in a table
- Shows name, email, account type, and balance
- Provides links to view, edit, or delete clients
- Handles loading and error states

### ClientFormComponent
- Reusable form for creating and editing clients
- Reactive forms with validation
- Real-time error messages
- Supports both create (POST) and update (PUT) operations

### ClientDetailComponent
- Shows detailed information about a single client
- Provides edit and delete actions
- Displays formatted balance with currency symbol

## Services

### ClientService
- HTTP client for backend API communication
- Methods: getAllClients(), getClientById(), createClient(), updateClient(), deleteClient()
- Observable-based API for reactive programming

## Validation

- **Name**: Required, 2-100 characters
- **Email**: Required, valid email format
- **Account Type**: Required, must select SAVINGS or CHECKING
- **Balance**: Required, must be non-negative integer

## API Integration

The application connects to the backend API at `http://localhost:8080/api/clients`

Make sure the backend is running before starting the frontend.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Styling

The application uses CSS Grid and Flexbox for responsive layouts. Each component has its own stylesheet for scoped styling.

## Error Handling

- Network errors display user-friendly messages
- Form validation errors show field-specific feedback
- Server validation errors from the backend are displayed to the user

## Performance

- Lazy loading routes
- OnPush change detection strategy in components
- Tree-shaking enabled for production builds
