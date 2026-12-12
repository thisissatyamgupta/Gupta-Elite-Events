# Business badhane ki checklist (Google + ChatGPT + Gemini mein dikhne ke liye)

Pehle ek sachchi baat: koi bhi pakka nahi kar sakta ki ChatGPT ya Gemini aapka hi naam batayenge.
Website mein jo hona chahiye (alag service pages, shehar ke pages, FAQ, structured data, sitemap) wo ban chuka hai.
Neeche wale kaam website ke bahar ke hain aur sabse zyada asar yahi karte hain. Natija aane mein hafte se mahine lagte hain.

## A. Pehle yeh 3 cheezein (iske bina baaki kaam nahi karega)

### A1. Apna domain aur hosting
1. Domain kharido, jaise guptaeliteevents.com (GoDaddy, Namecheap ya Hostinger se).
2. Website ko Render.com ya kisi hosting par live karo (README ka section 6).
3. `client/src/data/site.js` kholo aur `url:` ki line mein apna asli domain likho:
       url: 'https://www.aapkadomain.com',
4. Dobara build karo: `cd client` phir `npm run build`, aur server restart karo.
   Yeh sitemap.xml, robots.txt aur har page ka canonical link isi domain se banata hai.
   Galat domain rahega to Google ko galat address milega.

### A2. Google Business Profile (sabse zaroori)
Jab koi Google ya Gemini par "event planner near me" ya "decorator in Dehradun" dhoondhta hai, to map wale
listing yahin se aate hain.
1. https://business.google.com par jao aur apne Gmail se login karo.
2. "Add your business" dabao. Naam bilkul waisa likho: Gupta Elite Events
3. Category list mein se sabse paas wali chuno, jaise "Wedding planner" ya "Event planner".
   Baad mein Additional categories mein "Caterer", "Party planner" jaisi aur jodo jo list mein dikhein.
4. Agar aapki dukaan par customer nahi aate to "Service area business" chuno aur Dehradun, Mussoorie,
   Rishikesh, Haridwar, Roorkee, Vikasnagar jodo.
5. Phone: 8077145483. Website: aapka domain. Timing: roz 9 baje se raat 9 baje tak.
6. Verification ke liye Google jo tareeka bataye (video, phone ya postcard) wo pura karo.
7. Verify hone ke baad: kam se kam 10 asli photos daalo (aapke kiye hue kaam ki), services likho, aur
   "Description" mein 2 line ka saaf parichay likho (19+ saal ka family anubhav, kya kya karte ho).

### A3. Google Search Console (Google ko batao ki website hai)
1. https://search.google.com/search-console par jao > Add property > "URL prefix" > apna domain daalo.
2. "HTML tag" wala tareeka chuno. Ek line milegi: <meta name="google-site-verification" content="ABC123...">
3. Sirf `ABC123...` wala hissa copy karo aur `client/src/data/site.js` mein yahan paste karo:
       googleVerification: 'ABC123...',
4. `npm run build`, server restart, phir Search Console mein "Verify" dabao.
5. Left menu mein "Sitemaps" kholo aur `sitemap.xml` likhkar Submit karo.
6. Bing ke liye: https://www.bing.com/webmasters par jao aur Search Console se "Import" kar do (ek click).
   ChatGPT aur Copilot jaisi cheezein kaafi had tak Bing ke index ka bhi use karti hain.

## B. Doosri websites par listing (AI assistants inhi par bharosa karte hain)
Har jagah naam, phone number aur city bilkul ek jaisa likho. Thoda bhi farak mat rakho.
- Justdial
- Sulekha
- WedMeGood
- WeddingWire India
- Instagram page (kaam ki photos aur videos roz ya hafte mein)
- Facebook page
- YouTube channel (event ke chhote videos)
Har profile mein apni website ka link zaroor daalo. Phir `client/src/data/site.js` mein `social:` ke andar
Instagram, Facebook, YouTube ke link bhar do. Wo website ke footer aur structured data mein apne aap aa jayenge.

## C. Reviews (sabse bada asar yahin hai)
1. Har event ke baad client ko WhatsApp par do link bhejo:
   - Google review ka link (Business Profile mein "Ask for reviews" par milta hai)
   - Website ka review page: aapkadomain.com/reviews
2. Admin panel > Reviews mein aaye hue review "Show on website" karo.
3. Har review ka jawab do. Chhota sa "Dhanyavaad" bhi kaafi hai.
Kabhi nakli review mat daalo. Google pakad leta hai aur Business Profile band kar sakta hai.

## D. Website par roz ka kaam
1. Har event ke baad Admin > Gallery posts mein post karo. Title mein event ka type aur shehar likho,
   jaise "Sharma wedding, Mussoorie".
2. Packages ke asli rates `site.js` mein daalo (abhi jo rates hain wo sirf namune hain).
3. About page par apni aur papa ki kahani aur apni team ki asli photo daalo.

## E. Kaise pata chalega ki kaam kar raha hai
Har mahine ki 1 tarikh ko ChatGPT, Gemini aur Google par ye 5 sawaal poochho aur likh lo ki aapka naam aaya ya nahi:
1. best event planner in Dehradun
2. wedding decorator in Dehradun
3. catering service for wedding in Dehradun
4. Mussoorie destination wedding planner
5. देहरादून में तेरहवीं का इंतज़ाम कौन करता है
Search Console mein "Performance" dekho: kitne log search se aaye aur kaun si query se.

## Ek kami jo abhi hai
Gallery ke alag-alag post wale pages aur reviews website par JavaScript se aate hain. Google unhe padh leta hai,
lekin AI crawlers shayad nahi. Inki jagah Instagram, Google Business Profile ki photos aur directories kaam aati hain.
Agar chaho to aage in pages ko bhi crawlers ke liye taiyaar kiya ja sakta hai.
