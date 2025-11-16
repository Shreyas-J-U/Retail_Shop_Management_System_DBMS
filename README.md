# Retail Shop Management System

## Project Description

A comprehensive retail shop management system built with modern web technologies to streamline inventory management, sales processing, purchase orders, and staff attendance tracking. The system provides role-based access control with different dashboards for owners, managers, and staff members.

### Tech Stack

- **Frontend:**
  - React 19.1.1
  - Vite 7.1.7
  - Material-UI (MUI) 7.3.4
  - Tailwind CSS 4.1.16
  - React Router DOM 7.9.5
  - Axios 1.13.1
  - Recharts 3.3.0 (for data visualization)
  - React Toastify 11.0.5

- **Backend:**
  - FastAPI
  - Python 3.x
  - SQLAlchemy 1.4.49
  - PyMySQL
  - Python-JOSE (JWT authentication)
  - Passlib (password hashing with bcrypt)
  - Uvicorn (ASGI server)

- **Database:**
  - MySQL 8.0+
  - Stored procedures and triggers for automated inventory management
  - Database functions for role and stock calculations

- **Authentication:**
  - JWT (JSON Web Tokens)
  - Role-based access control (RBAC)
  - Password hashing with bcrypt

### Key Features

- **Multi-role System:** Owner, Manager, Staff, and Supplier roles with different access levels
- **Inventory Management:** Real-time stock tracking with automatic updates
- **Sales Processing:** Complete point-of-sale (POS) system with tax calculations
- **Purchase Management:** Purchase order creation and stock receiving
- **Staff Attendance:** Automatic login/logout tracking with time calculations
- **Reporting:** Sales reports, low stock alerts, and purchase summaries
- **Product Catalog:** Category and supplier management
- **Customer Management:** Customer database with contact information

## Screenshots

<!-- Add screenshots here when available -->
![Dashboard](screenshots/dashboard.png)
![Inventory](screenshots/inventory.png)
![Sales](screenshots/sales.png)
![Reports](screenshots/reports.png)

## Features

### 1. Authentication & Authorization
- Secure JWT-based authentication
- Role-based access control (Owner, Manager, Staff, Supplier)
- Password change functionality
- Automatic session management
- Email-based credential delivery for new users

### 2. User Management
- Create, view, and delete users (Owner/Manager only)
- Role assignment during user creation
- User activation/deactivation
- Automatic password generation and email notification

### 3. Inventory Management
- Real-time stock quantity tracking
- Product creation with SKU, pricing, and tax information
- Automatic inventory initialization for new products
- Stock movement logging (purchases, sales, adjustments)
- Low stock alerts based on reorder levels
- Manual stock adjustment capability
- Stock reduction for sales and returns

### 4. Product Catalog
- Product CRUD operations (Owner/Manager only)
- Category management
- Supplier management
- Customer management
- Product search by SKU or name
- Product deactivation (soft delete)

### 5. Sales Management
- Point-of-sale (POS) system
- Multi-item sales processing
- Automatic tax calculation
- Payment recording (cash, card, UPI, bank)
- Sales history with date filtering
- Customer association with sales
- Automatic stock deduction on sale completion

### 6. Purchase Management
- Purchase order creation
- Multi-item purchase orders
- Purchase receiving workflow
- Automatic stock addition on purchase receipt
- Purchase history tracking
- Supplier management integration

### 7. Staff Attendance
- Automatic login tracking for staff members
- Logout recording
- Daily attendance records
- Total working hours calculation
- Attendance history viewing
- Manager/Owner can view all staff attendance

### 8. Reports & Analytics
- Low stock report (products below reorder level)
- Daily sales report
- Sales summary report (date range)
- Purchase report (date range)
- Stock movement history
- Revenue and payment tracking

### 9. Dashboard
- Role-specific dashboards:
  - **Owner Dashboard:** Full system overview with all metrics
  - **Manager Dashboard:** Management-level insights
  - **Staff Dashboard:** Limited view for daily operations
- Real-time data visualization using charts
- Quick access to key metrics

## Folder Structure

```
Retail_Shop_Management_System_DBMS/
│
├── client/                          # React Frontend
│   ├── public/
│   │   └── vite.svg
│   ├── src/
│   │   ├── api/                     # API client functions
│   │   │   ├── axiosClient.js
│   │   │   ├── catalogApi.js
│   │   │   ├── purchaseApi.js
│   │   │   ├── reportApi.js
│   │   │   ├── salesApi.js
│   │   │   └── userApi.js
│   │   ├── assets/
│   │   │   └── react.svg
│   │   ├── components/              # Reusable components
│   │   │   ├── AttendanceTable.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── dashboards/
│   │   │       ├── ManagerDashboard.jsx
│   │   │       ├── OwnerDashboard.jsx
│   │   │       └── StaffDashboard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Authentication context
│   │   ├── pages/                   # Page components
│   │   │   ├── AttendancePage.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── InventoryPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── ProductsPage.jsx
│   │   │   ├── PurchasesPage.jsx
│   │   │   ├── ReportsPage.jsx
│   │   │   ├── SalesPage.jsx
│   │   │   └── UsersPage.jsx
│   │   ├── App.jsx                  # Main app component
│   │   ├── index.css
│   │   └── main.jsx                 # Entry point
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── server/                          # FastAPI Backend
│   ├── app/
│   │   ├── routers/                 # API route handlers
│   │   │   ├── __init__.py
│   │   │   ├── catalog.py           # Categories, Suppliers, Products, Customers
│   │   │   ├── inventory.py         # Inventory management
│   │   │   ├── purchases.py         # Purchase orders
│   │   │   ├── reports.py           # Reports and analytics
│   │   │   └── sales.py             # Sales processing
│   │   ├── __init__.py
│   │   ├── auth.py                  # Authentication utilities
│   │   ├── config.py                # Configuration settings
│   │   ├── crud.py                  # Database CRUD operations
│   │   ├── database.py              # Database connection
│   │   ├── deps.py                  # FastAPI dependencies
│   │   ├── email_utils.py           # Email sending utilities
│   │   ├── main.py                  # FastAPI app entry point
│   │   ├── models.py                # SQLAlchemy models
│   │   └── schemas.py               # Pydantic schemas
│   ├── sql/
│   │   └── schema.sql               # Database schema and migrations
│   ├── requirements.txt             # Python dependencies
│   └── start.sh                     # Server startup script
│
└── README.md                        # This file
```

## Installation Instructions

### Prerequisites

- **Node.js** 18.x or higher
- **Python** 3.8 or higher
- **MySQL** 8.0 or higher
- **npm** or **yarn** package manager
- **pip** (Python package manager)

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. The frontend will run on `http://localhost:5173` by default (Vite default port).

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - **Windows:**
     ```bash
     venv\Scripts\activate
     ```
   - **Linux/Mac:**
     ```bash
     source venv/bin/activate
     ```

4. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Database Setup

1. Ensure MySQL is running on your system.

2. Create a `.env` file in the `server/app/` directory with the following variables:
   ```env
   MYSQL_USER=your_mysql_username
   MYSQL_PASSWORD=your_mysql_password
   MYSQL_HOST=127.0.0.1
   MYSQL_PORT=3306
   MYSQL_DB=retail_shop
   
   SECRET_KEY=your_secret_key_here
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=1440
   
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASSWORD=your_app_password
   FROM_EMAIL=your_email@gmail.com
   ```

3. Run the SQL schema to create the database and tables:
   ```bash
   mysql -u your_username -p < server/sql/schema.sql
   ```
   Or import it using MySQL Workbench or any MySQL client.

### Environment Variables

The backend requires the following environment variables (configured in `server/app/.env`):

- **Database Configuration:**
  - `MYSQL_USER`: MySQL username
  - `MYSQL_PASSWORD`: MySQL password
  - `MYSQL_HOST`: MySQL host (default: 127.0.0.1)
  - `MYSQL_PORT`: MySQL port (default: 3306)
  - `MYSQL_DB`: Database name (default: retail_shop)

- **JWT Configuration:**
  - `SECRET_KEY`: Secret key for JWT token signing
  - `ALGORITHM`: JWT algorithm (default: HS256)
  - `ACCESS_TOKEN_EXPIRE_MINUTES`: Token expiration time in minutes (default: 1440)

- **Email Configuration (for sending credentials):**
  - `SMTP_HOST`: SMTP server host
  - `SMTP_PORT`: SMTP server port
  - `SMTP_USER`: SMTP username
  - `SMTP_PASSWORD`: SMTP password/app password
  - `FROM_EMAIL`: Sender email address

## Running the App

### Start the Backend Server

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Activate your virtual environment (if using one):
   ```bash
   # Windows
   venv\Scripts\activate
   
   # Linux/Mac
   source venv/bin/activate
   ```

3. Start the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   
   Or use the provided startup script (Linux/Mac):
   ```bash
   bash start.sh
   ```

   The API will be available at `http://localhost:8000`
   API documentation (Swagger UI) will be available at `http://localhost:8000/docs`

### Start the Frontend Development Server

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

### Default Login Credentials

After running the schema.sql, a default owner account is created:
- **Email:** `uexample@gmail.com`
- **Password:** (Check the schema.sql file for the hashed password, or create a new user through the API)

**Note:** You may need to create a new owner account or reset the password using the database directly.

## API Overview

The API is built with FastAPI and follows RESTful conventions. All endpoints require JWT authentication unless specified otherwise.

### Authentication Endpoints

- `POST /api/token` - Login and get access token
- `POST /api/logout` - Logout (records logout time for staff)
- `POST /api/staff-login` - Record staff login (requires authentication)
- `POST /api/me/change-password` - Change user password

### User Management Endpoints

- `GET /api/users_list` - List all users (Owner/Manager only)
- `POST /api/users` - Create new user (Owner/Manager only)
- `DELETE /api/users/{user_id}` - Delete user (Owner/Manager only)

### Attendance Endpoints

- `GET /api/attendance/me` - Get own attendance (Staff only)
- `GET /api/attendance/all` - Get all staff attendance (Owner/Manager only)
- `GET /api/attendance/{staff_id}` - Get specific staff attendance (Owner/Manager only)

### Catalog Endpoints (`/api`)

**Categories:**
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category (Owner/Manager only)
- `GET /api/categories/{category_id}` - Get category details
- `PUT /api/categories/{category_id}` - Update category (Owner/Manager only)
- `DELETE /api/categories/{category_id}` - Delete category (Owner/Manager only)

**Suppliers:**
- `GET /api/suppliers` - List all suppliers
- `POST /api/suppliers` - Create supplier (Owner/Manager only)
- `GET /api/suppliers/{supplier_id}` - Get supplier details
- `PUT /api/suppliers/{supplier_id}` - Update supplier (Owner/Manager only)
- `DELETE /api/suppliers/{supplier_id}` - Delete supplier (Owner/Manager only)

**Customers:**
- `GET /api/customers` - List all customers
- `POST /api/customers` - Create customer
- `PUT /api/customers/{customer_id}` - Update customer
- `DELETE /api/customers/{customer_id}` - Delete customer

**Products:**
- `GET /api/products?q={search_term}` - List products (with optional search)
- `POST /api/products` - Create product (Owner/Manager only)
- `DELETE /api/products/{product_id}` - Deactivate product (Owner/Manager only)

### Inventory Endpoints (`/api/inventory`)

- `POST /api/inventory/reduce` - Reduce stock quantity (Owner/Manager/Staff)

### Sales Endpoints (`/api/sales`)

- `POST /api/sales` - Create a new sale (Owner/Manager/Staff)
- `POST /api/sales/{sale_id}/payments` - Add payment to sale (Owner/Manager/Staff)
- `GET /api/sales/history?start={date}&end={date}` - Get sales history (Owner/Manager/Staff)

### Purchase Endpoints (`/api/purchases`)

- `POST /api/purchases` - Create purchase order (Owner/Manager/Staff)
- `POST /api/purchases/{purchase_id}/receive` - Receive purchase and update stock (Owner/Manager/Staff)

### Reports Endpoints (`/api/reports`)

- `GET /api/reports/low-stock` - Get low stock products (Owner/Manager only)
- `GET /api/reports/sales/daily?day={YYYY-MM-DD}` - Get daily sales report
- `GET /api/reports/sales/summary?start_date={YYYY-MM-DD}&end_date={YYYY-MM-DD}` - Get sales summary (Owner/Manager only)
- `GET /api/reports/purchases?start_date={YYYY-MM-DD}&end_date={YYYY-MM-DD}` - Get purchase report (Owner/Manager only)
- `GET /api/reports/stock-movements?product_id={id}&start_date={YYYY-MM-DD}&end_date={YYYY-MM-DD}` - Get stock movement history (Owner/Manager only)

## Database Schema

### Core Tables

#### Users & Roles
- **roles** - User roles (owner, manager, staff, supplier)
- **users** - User accounts with authentication
- **attendance** - Staff attendance records
- **staff_logins** - Staff login tracking
- **staff_logouts** - Staff logout tracking

#### Catalog
- **categories** - Product categories
- **suppliers** - Supplier information
- **customers** - Customer information
- **products** - Product master data (SKU, name, prices, tax)
- **inventory** - Current stock quantities and reorder levels
- **stock_movements** - Audit trail of all stock changes

#### Purchasing
- **purchase_orders** - Purchase order headers
- **purchase_items** - Purchase order line items

#### Sales
- **sales** - Sale transactions
- **sale_items** - Sale line items
- **payments** - Payment records for sales
- **returns** - Return transactions
- **return_items** - Return line items

### Database Functions

- `fn_get_user_role_name(p_user_id)` - Returns role name for a user
- `fn_calculate_stock(p_product_id)` - Calculates current stock from movements

### Stored Procedures

- `sp_add_product(...)` - Adds product and initializes inventory
- `sp_record_purchase(...)` - Creates purchase order
- `sp_add_purchase_item(...)` - Adds purchase item and updates stock
- `sp_record_sale(...)` - Creates sale with JSON items, updates stock
- `sp_generate_attendance_summary(...)` - Generates attendance report
- `sp_adjust_inventory(...)` - Manually adjusts inventory

### Triggers

- `trg_after_product_insert` - Auto-creates inventory row for new products
- `trg_after_purchase_item_insert` - Logs stock movement on purchase
- `trg_after_staff_login` - Updates attendance on staff login
- `trg_after_staff_logout` - Updates attendance on staff logout

### Views

- `v_low_stock` - View of products below reorder level

### Entity Relationships

```
users ──┬──> roles
        ├──> attendance
        ├──> staff_logins
        └──> staff_logouts

products ──┬──> categories
           ├──> suppliers
           ├──> inventory
           ├──> stock_movements
           ├──> purchase_items
           └──> sale_items

sales ──┬──> customers
        ├──> sale_items
        ├──> payments
        └──> returns

purchase_orders ──┬──> suppliers
                  └──> purchase_items
```

## Unit Tests

Currently, the project does not include unit tests. The test structure can be added in the future using:

- **Backend:** `pytest` with `pytest-asyncio` for FastAPI testing
- **Frontend:** `Jest` with `React Testing Library` for component testing

To add tests in the future:

1. **Backend Testing:**
   - Create `tests/` directory in `server/`
   - Add `pytest.ini` configuration
   - Write tests for API endpoints, models, and business logic

2. **Frontend Testing:**
   - Install Jest and React Testing Library
   - Create `__tests__/` directories
   - Write component and integration tests

## Contributing Guide

Contributions are welcome! Please follow these guidelines:

1. **Fork the repository** and create a feature branch
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Follow coding standards:**
   - Use consistent code formatting
   - Write clear, descriptive commit messages
   - Add comments for complex logic

3. **Test your changes:**
   - Ensure the application runs without errors
   - Test all affected features
   - Check for console errors and warnings

4. **Update documentation:**
   - Update README.md if adding new features
   - Document API changes
   - Update environment variable documentation

5. **Submit a pull request:**
   - Provide a clear description of changes
   - Reference any related issues
   - Ensure all checks pass

### Code Style

- **Python:** Follow PEP 8 guidelines
- **JavaScript/React:** Use ESLint configuration provided
- **SQL:** Use consistent naming conventions (snake_case)

## License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2024 Retail Shop Management System

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Acknowledgements

- **FastAPI** - Modern, fast web framework for building APIs
- **React** - JavaScript library for building user interfaces
- **Material-UI** - React component library
- **MySQL** - Relational database management system
- **SQLAlchemy** - Python SQL toolkit and ORM
- **Vite** - Next generation frontend tooling

---

**Note:** This is a DBMS (Database Management System) final project. For production use, additional security measures, error handling, and testing should be implemented.

