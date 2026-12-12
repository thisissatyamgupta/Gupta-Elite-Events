# Gupta Elite Events: Website + Admin Panel (MERN)

## 1. Pehli baar chalane ke steps
1. Node.js (v18 ya naya) install karo: https://nodejs.org
2. MongoDB Atlas (free): https://www.mongodb.com/atlas par account banao > free cluster banao >
   "Connect" > "Drivers" se connection string copy karo.
   Network Access mein "Allow access from anywhere" kar do.
3. `server` folder mein `.env.example` ki copy banao aur uska naam `.env` rakho.
   `.env` kholkar yeh bharo (har line ke upar likha hai kya karna hai):
   - MONGODB_URI   (Atlas wali string, <password> ki jagah apna password)
   - ADMIN_EMAIL aur ADMIN_PASSWORD   (admin login ke liye, apna khud ka choose karo)
   - JWT_SECRET   (koi bhi lamba random text)
   - EMAIL_USER, EMAIL_PASS   (email alert ke liye, neeche step 3 dekho. Abhi khali chhod sakte ho)
4. Do terminal kholo:

   Terminal 1 (backend):
       cd server
       npm install
       npm run dev

   Terminal 2 (website):
       cd client
       npm install
       npm run dev

5. Website: http://localhost:5173
   Admin panel: http://localhost:5173/admin   (ADMIN_EMAIL aur ADMIN_PASSWORD se login)

## 2. Admin panel mein kya hai
- Dashboard: saal ka turnover, received, pending, kharcha, profit/loss, cash in hand,
  mahine-wise graph, category-wise kharcha, har event ka profit/loss. Upar se saal badal sakte ho.
- Enquiries: website se aayi saari queries. Status badlo (New/Contacted/Booked/Closed), private note likho,
  call/WhatsApp karo, ya "Make it an event" se seedha event bana lo.
- Events and accounts: har kaam ki poori detail: client, date, venue, menu, decoration,
  deal amount, client se mile paise (payments) aur us event ke kharche. Profit/loss apne aap banta hai.
  Menu ya decoration na ho to wahan "no catering" / "no decoration" likh do.
- Expenses: office ke general kharche (rent, salary) aur kisi bhi event ka kharcha.
- Gallery posts: apne kaam ki photos/videos post karo (title, date, city, description).
  Yeh website ke Gallery page par dikhta hai. Hide/Show aur Delete bhi hai.
- Reviews: customer ke review pehle "Waiting" mein aate hain. "Show on website" dabane par hi dikhte hain.

## 3. Email alert (nayi enquiry / review aane par)
Gmail se:
1. Google Account > Security > 2-Step Verification ON karo.
2. Wahin "App passwords" mein ek password banao (16 akshar).
3. `server/.env` mein: EMAIL_USER=aapka@gmail.com  aur  EMAIL_PASS=wo 16 akshar ka password
4. Server dobara chalao (Ctrl+C, phir npm run dev). Alert EMAIL_USER par aayega,
   alag email par chahiye to NOTIFY_EMAIL mein likho.
(Gmail ka normal password kaam nahi karega, App password hi chahiye.)

## 4. Hisaab kaise banta hai
- Turnover      = us saal ke saare events (cancelled chhodkar) ka deal amount
- Received      = un events mein client se mila hua paisa
- Pending       = Turnover - Received
- Expenses      = us saal ke saare kharche (event wale + office wale)
- Profit / Loss = Turnover - Expenses  (minus aaye to Loss)
- Cash in hand  = Received - Expenses
Event ki date jis saal ki hai, wo event us saal ke turnover mein ginta hai.

## 5. Content kahan badalna hai
- Phone, social links, address, email, services, packages ke rates: `client/src/data/site.js`
- Rang: `client/src/styles.css` ke sabse upar :root

## 6. Live karne ke liye (production)
    cd client && npm run build      (yeh 21 public pages ko asli HTML mein bhi likh deta hai, sitemap.xml, robots.txt, llms.txt ke saath)
    cd ../server && npm start
Server `client/dist` aur `server/uploads` dono serve karta hai.
IMPORTANT: Upload ki hui photos/videos `server/uploads` folder mein save hoti hain.
Render/Railway ki free service par yeh folder restart par mit jaata hai. Live karte waqt
persistent disk lagao ya photos Cloudinary jaisi service par rakho (is baare mein poochh lena).

## 7. Google / ChatGPT / Gemini mein dikhna (SEO)
- Website mein ab 7 service pages, 6 shehar ke pages, FAQ (Hindi + English), sitemap, robots.txt, llms.txt
  aur structured data hai. Sab client/src/data/seoContent.js aur client/src/seo.js se aate hain.
- ZAROORI: `client/src/data/site.js` mein `url:` ko apne asli domain se badlo, warna sitemap galat address dega.
- Website ke bahar ke kaam (Google Business Profile, Search Console, directories, reviews): GROWTH-CHECKLIST.md
- Dev mein (`npm run dev`) pages normal chalte hain. Prerender sirf `npm run build` mein hota hai.
