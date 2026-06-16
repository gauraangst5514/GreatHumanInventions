# Deployment and Indian Payments Plan

This repository now contains two independently deployable Next.js apps:

- `./` storefront: customer-facing ecommerce website.
- `./admin-panel` admin: private operations dashboard for products, categories, content, orders, fulfillment, and payment readiness.

## Recommended Deployment Shape

Use two deployments, even if they live in the same Git repository.

| App | Project root | Example domain | Purpose |
| --- | --- | --- | --- |
| Storefront | `/` | `greathumaninventions.com` | Product discovery, cart, checkout |
| Admin panel | `/admin-panel` | `admin.greathumaninventions.com` | Operations only |

The two apps should share one production backend layer:

- Database: products, categories, inventory, orders, customers, content.
- Payment API: create payment sessions/orders, verify gateway responses, handle webhooks.
- Auth: protect admin with real authentication before deployment.
- Storage: product images and documents.

## Storefront Deploy Commands

```bash
npm install
npm run lint
npm run build
```

## Admin Deploy Commands

```bash
npm install
cd admin-panel
npm run lint
npm run build
```

On Vercel or similar platforms, create a second project for the admin app and set its root directory to `admin-panel`.

## Environment Variables

Create separate environment variables for preview and production.

```bash
# Shared backend
DATABASE_URL=
ADMIN_SESSION_SECRET=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_ADMIN_URL=

# Razorpay
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# PhonePe
PHONEPE_MERCHANT_ID=
PHONEPE_SALT_KEY=
PHONEPE_SALT_INDEX=
PHONEPE_BASE_URL=
PHONEPE_CALLBACK_URL=
PHONEPE_REDIRECT_URL=
```

## Razorpay Integration Model

Official docs: https://razorpay.com/docs/payments/server-integration/nodejs/integration-steps/?preferred-country=IN

Recommended flow:

1. Storefront creates an internal order in the database with status `payment_pending`.
2. Backend creates a Razorpay order using `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
3. Storefront opens Razorpay Checkout using the returned order id.
4. Backend verifies the returned payment signature.
5. Razorpay webhook confirms payment lifecycle events such as captured, failed, refunded, or disputed.
6. Only the backend updates the order to `paid`, `failed`, or `refunded`.

Webhook docs: https://razorpay.com/docs/webhooks/?preferred-country=IN

Important production rule: use webhooks for reconciliation, and supplement user-facing confirmation with server-side verification.

## PhonePe Integration Model

Official overview: https://www.phonepe.com/guides/payment-gateway/what-are-payment-gateway-apis/

Recommended flow:

1. Storefront creates an internal order in the database with status `payment_pending`.
2. Backend initiates a PhonePe payment request with merchant credentials and redirect/callback URLs.
3. Customer completes the hosted/redirect checkout flow.
4. PhonePe redirects the customer and sends backend payment status updates.
5. Backend verifies transaction status before marking the order as paid.
6. Admin panel reads the verified order/payment state from the database.

PhonePe also recommends sandbox testing before production and transaction verification before confirming an order.

## Backend Routes To Add Next

These routes should live in a backend/API app, or in the storefront app until the system grows:

```text
POST /api/orders
GET  /api/orders/:id
POST /api/payments/razorpay/create-order
POST /api/payments/razorpay/verify
POST /api/webhooks/razorpay
POST /api/payments/phonepe/initiate
GET  /api/payments/phonepe/status/:merchantTransactionId
POST /api/webhooks/phonepe
```

## Admin Auth Before Launch

The admin panel is intentionally separate, but it is not yet protected by login. Before production:

1. Add admin authentication.
2. Restrict admin users by role.
3. Protect API mutations server-side.
4. Add audit logs for product edits, refunds, order status changes, and content changes.

## Data Model To Move From Mock To Real

Start with these tables:

```text
products
categories
product_images
inventory_movements
customers
orders
order_items
payments
refunds
shipments
content_blocks
admin_users
audit_logs
```

## Go-Live Checklist

- Business KYC completed with selected gateway.
- Live gateway credentials added only to production environment.
- Webhook endpoint is public HTTPS.
- Webhook signatures are verified against raw request body.
- Order status is idempotent and never double-fulfilled.
- Test success, failure, pending UPI, refund, webhook retry, and network interruption cases.
- Admin panel is behind authentication.
- Storefront and admin have separate domains and deployments.
