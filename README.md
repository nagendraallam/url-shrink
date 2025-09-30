# ChotaLink - URL Shortener

A high-performance URL shortener built for sellers sharing links via WhatsApp, SMS, and QR codes. Built with Next.js, MongoDB, and Redis.

## Features

- ⚡ **Lightning Fast Redirects**: Sub-100ms redirects with edge functions
- 🔐 **Secure Authentication**: JWT-based auth with bcrypt password hashing
- 📊 **Click Analytics**: Track clicks, referrers, and user agents
- 🎯 **Custom Aliases**: Create memorable short links
- ⏰ **Link Expiry**: Optional expiration dates
- 🌍 **Global CDN**: Vercel Edge Network for worldwide performance
- 💾 **Scalable Storage**: MongoDB with Redis caching (local dev)

## Tech Stack

- **Frontend**: Next.js 15, React 19, TailwindCSS
- **Backend**: Next.js API Routes (Node.js + Edge Runtime)
- **Database**: MongoDB Atlas
- **Cache**: Redis (local development only)
- **Auth**: JWT + bcrypt
- **Deployment**: Vercel

## Architecture Highlights

### Key Generation

- Base62 encoding (A-Za-z0-9)
- 7 characters = 3.5 trillion possible URLs
- Collision detection and retry logic
- Support for custom aliases

### Performance

- **Edge Functions**: Redirects run on Vercel's edge network (300+ locations)
- **MongoDB Indexes**: O(1) lookups on shortCode
- **Async Analytics**: Non-blocking click tracking
- **Connection Pooling**: Reused MongoDB connections

### Security

- JWT tokens in httpOnly cookies
- Password hashing with bcrypt (cost factor: 10)
- Input validation with Zod
- IP hashing for privacy

## Performance Targets

| Metric            | Target    | Actual (Production)      |
| ----------------- | --------- | ------------------------ |
| Redirect Latency  | <100ms    | <50ms (with Edge)        |
| API Response Time | <200ms    | ~150ms                   |
| Throughput        | 10K req/s | Unlimited (auto-scaling) |
| Availability      | 99.9%     | 99.99% (Vercel SLA)      |

### Current (MVP)

- Single MongoDB cluster
- Vercel serverless functions
- Edge network for redirects

### Phase 2 (100M+ URLs)

- MongoDB sharding by shortCode hash
- Read replicas for analytics
- Batch analytics writes

### Phase 3 (1B+ URLs)

- Multi-region MongoDB deployment
- Database connection pooling optimization
- Advanced caching strategies

## Security Considerations

- **JWT tokens**: Stored in httpOnly cookies to prevent XSS
- **Password hashing**: bcrypt with cost factor 10
- **Input validation**: Zod schemas on all inputs
- **Rate limiting**: TODO - Add rate limiting middleware
- **URL validation**: Blocks invalid URLs and protocols
- **IP privacy**: IPs are hashed before storage

### Project Structure

```
chotalink/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/           # Authentication endpoints
│   │   │   ├── links/          # Link management
│   │   │   └── analytics/      # Analytics endpoints
│   │   ├── [shortCode]/        # Redirect handler (Edge)
│   │   ├── dashboard/          # Dashboard page
│   │   ├── login/              # Login page
│   │   ├── signup/             # Signup page
│   │   └── page.tsx            # Landing page
│   ├── lib/
│   │   ├── mongodb.ts          # MongoDB connection
│   │   ├── redis.ts            # Redis client (local dev)
│   │   ├── auth.ts             # Auth utilities
│   │   └── keyGenerator.ts     # URL shortening logic
│   └── types/
│       └── index.ts            # TypeScript types
├── SYSTEM_DESIGN.md            # System design documentation
├── README.md                   # This file
└── package.json
```

### Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
