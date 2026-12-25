add register page with rate limit and a function to verify email of the user

abandon gmail test and use other tech to send emails for both reset pass and verify email


# Customer Purchase & Sales Workflow

This section is an operational reference for the current customer request flows. The forms collect requests and the email workflow notifies the customer and project owner. Payment, fulfillment, and development steps described as manual are performed by the owner outside Dashboard-core.

## 1. Starter Kit Purchase — $19

### Implemented workflow

- Customer clicks **Purchase Starter Kit** on the pricing card.
- Customer submits their name, email, and preferred payment currency (USDT or USDC).
- The request is submitted through `POST /api/inquiries` with `inquiryType: "starter-kit-purchase"`.
- The server validates the request and sets the product price to $19 USD; it does not trust a client-supplied price.
- The owner receives an email notification containing the customer's information and preferred currency.
- The customer receives an acknowledgment email that explains payment instructions will follow after review.
- The notification uses the customer's email as `replyTo`, so the owner can reply directly.

### Manual process after submission

1. Review the purchase request.
2. Email the customer payment instructions, including the accepted cryptocurrency, network, amount, and receiving wallet address.
3. The customer sends payment.
4. Independently verify the blockchain transaction.
5. After payment is verified, manually deliver the Starter Kit source code and installation documentation by email or another agreed delivery method.

**Payment processing, wallet monitoring, payment verification, and automatic delivery are not implemented.** The owner performs these steps manually.

## 2. Feature Request — From $19

### Implemented workflow

- Customer selects one available option:
  - **Single Feature — $19**
  - **Small Feature Pack — $39**
  - **Extended Request — from $79**
- Customer submits their name, email, selected option, requested features, target page or component, and expected behavior through the existing Feature Request form.
- The request is submitted through `POST /api/inquiries` using the feature inquiry payload and selected package.
- The owner receives an email notification, and the customer receives a confirmation email.
- The owner reviews the requested scope and responds directly to the customer.

### Manual process

1. Review the requested feature and determine its complexity.
2. Agree on the exact scope, price, and delivery expectations with the customer.
3. Arrange payment before development begins.
4. Implement and deliver the agreed work.
5. If the work requires Dashboard-core, the customer must obtain the Starter Kit before delivery, either separately or as part of the agreed arrangement.

Pricing depends on feature complexity, not simply on the number of requested features. One complex feature may require more work than several small changes. The listed options are starting prices; the final scope and price are reviewed and agreed before development.

## 3. Custom Development — From $249.99

### Implemented workflow

- Customer clicks **Request Custom Development** on the Custom Development Kit card.
- Customer submits their name, email, project title, detailed requirements, optional estimated budget, and mandatory acknowledgment of the deposit policy.
- The request is submitted through `POST /api/inquiries` with `inquiryType: "custom-development"`.
- The server validates and sanitizes the fields and requires explicit acknowledgment of the deposit policy.
- The owner receives an email notification, and the customer receives a confirmation email.
- The owner reviews the project and contacts the customer to discuss scope and pricing.

### Manual process

1. Review project requirements.
2. Discuss and define project scope.
3. Agree on the final project price and timeline.
4. Require an upfront deposit of at least 40% of the agreed total price.
5. Send payment instructions.
6. Verify payment independently.
7. Begin development only after the deposit is confirmed.
8. Collect the remaining balance according to the agreed payment terms.

The 40% deposit is calculated from the **final agreed project price**, not automatically from the advertised starting price.

## 4. Payment Policy

- Accepted payment currencies are USDT and USDC.
- Payments are handled manually; there is no checkout or payment processing in Dashboard-core.
- The owner sends payment instructions directly to customers after reviewing the purchase details or discussing the project scope.
- The owner independently verifies payment before product delivery or development begins.
- No payment gateway or automated cryptocurrency integration currently exists.
- A payment screenshot is not sufficient proof of payment. Verify the transaction independently before fulfillment or work begins.

## 5. Current Implementation Status

### Implemented

- Separate Starter Kit purchase, Feature Request, and Custom Development forms on the marketing pricing page.
- `POST /api/inquiries` request handling, including validation, request-size limits, a honeypot, and basic rate limiting.
- Email notifications to the configured `CONTACT_EMAIL` and customer confirmation emails through the existing mailer. Customer email is used as `replyTo` for owner notifications.
- Server-side fixed Starter Kit product price and server-side validation of the custom development deposit acknowledgment.

### Manual owner responsibilities

- Review requests, decide whether and how to proceed, and communicate scope, pricing, and timelines.
- Send payment instructions and independently verify transactions.
- Deliver the Starter Kit after verified payment, or begin agreed development only after the required deposit is confirmed.
- Collect remaining custom development payments under the terms agreed with the customer.

### Possible future work (not implemented)

- Payment processing or automated cryptocurrency payment integration.
- Order tracking and customer order status.
- Automated delivery after payment confirmation.

The current workflows send and receive email; they do not provide a ticketing system, order database, payment verification service, or automatic fulfillment.
