const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const nodemailer = require('nodemailer');

// Load environment variables manually
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      process.env[key] = val;
    }
  });
}

const rawInput = `K Annapurna	annapurnakokkonda@gmail.com	9160516886	1 Year Wordpress Hosting	19/07/2026 9:23 AM (IST)
Jansi Mathe	pardhujansi99@gmail.com	8500450174	1 Year Wordpress Hosting	19/07/2026 9:18 AM (IST)
Uma	uma.yampala21131@gmail.com	8179161579	1 Year Wordpress Hosting	19/07/2026 9:18 AM (IST)
VENKATESHWARARAO	chsunil222@gmail.com	9141482827	4 Years Wordpress Hosting	19/07/2026 9:18 AM (IST)
S Poolamala	poolamala123@gmail.com	9618313631	1 Year Wordpress Hosting	19/07/2026 8:35 AM (IST)
Manasa	devmanasa787@gmail.com	7744821220	4 Years Wordpress Hosting	19/07/2026 8:23 AM (IST)
Maruthi Baradi	maruthi.7783@gmail.com	8500456780	4 Years Wordpress Hosting	19/07/2026 8:12 AM (IST)
CH Ratnam	ratnapanic@gmail.com	8106059595	1 Year Wordpress Hosting	19/07/2026 8:08 AM (IST)
Subhashini	ganeshrikrith127@gmail.com	9550943745	1 Year Wordpress Hosting	19/07/2026 7:10 AM (IST)
Swathi	swathichilukala1@gmail.com	9666698762	1 Year Wordpress Hosting	19/07/2026 7:02 AM (IST)
S Poolamala	poolamala123@gmail.com	9618313631	1 Year Wordpress Hosting	19/07/2026 8:35 AM (IST)
Manasa	devmanasa787@gmail.com	7744821220	4 Years Wordpress Hosting	19/07/2026 8:23 AM (IST)
Maruthi Baradi	maruthi.7783@gmail.com	8500456780	4 Years Wordpress Hosting	19/07/2026 8:12 AM (IST)
CH Ratnam	ratnapanic@gmail.com	8106059595	1 Year Wordpress Hosting	19/07/2026 8:08 AM (IST)
Subhashini	ganeshrikrith127@gmail.com	9550943745	1 Year Wordpress Hosting	19/07/2026 7:10 AM (IST)
Swathi	swathichilukala1@gmail.com	9666698762	1 Year Wordpress Hosting	19/07/2026 7:02 AM (IST)
M sridevi	sripathi.medepalli123@gmail.com	8464894688	1 Year Wordpress Hosting	18/07/2026 11:01 PM (IST)
G G Sampath Kumar	gtechgsk@gmail.com	9440665694	1 Year Wordpress Hosting	18/07/2026 10:30 PM (IST)
Sudha Gadiraju	sudhagadiraju1990@gmail.com	7358790581	1 Year Wordpress Hosting	18/07/2026 9:05 PM (IST)
P Anitha	anuasr7093@gmail.com	7093030265	1 Year Wordpress Hosting	18/07/2026 8:36 PM (IST)
DodlaVijayalaxmi	laxmi142@gmail.com	9989864132	4 Years Wordpress Hosting	18/07/2026 7:33 PM (IST)
indira sannuthi	indira2309@gmail.com	9573219414	1 Year Wordpress Hosting	18/07/2026 6:39 PM (IST)
KATTA SRILEKHA	srilekhakatta37@gmail.com	6309906530	1 Year Wordpress Hosting	18/07/2026 6:05 PM (IST)
shaik v palem jubeda	shaikhussain013@gmail.com	9391250591	1 Year Wordpress Hosting	18/07/2026 4:50 PM (IST)
Yaradi Krishnamurty	dry2k7@gmail.com	9440347548	4 Years Wordpress Hosting	18/07/2026 3:55 PM (IST)
Yelti srinija	yeltisrinijareddysis@gmail.com	8464806428	4 Years Wordpress Hosting	18/07/2026 3:06 PM (IST)
Gajjala Vimala Devi	gajjalavimala@gmail.com	9515739744	1 Year Wordpress Hosting	18/07/2026 2:52 PM (IST)
Yerra Ramesh	rameshyerra74@gmail.com	8688589498	1 Year Wordpress Hosting	18/07/2026 2:26 PM (IST)
Kalyani B	knka0205@gmail.com	7842556463	1 Year Wordpress Hosting	18/07/2026 1:56 PM (IST)
Renuka devi	kolam.renukadevi@gmail.com	9542477199	1 Year Wordpress Hosting	18/07/2026 1:07 PM (IST)
Vinita	jyothichandana003@gmail.com	9182347856	1 Year Wordpress Hosting	18/07/2026 1:01 PM (IST)
Tulluri Naresh	nareshtulluri@gmail.com	9030100013	1 Year Wordpress Hosting	18/07/2026 10:53 AM (IST)
Ashwini	ashwiniheerakar143@gmail.com	9392960803	1 Year Wordpress Hosting	18/07/2026 9:59 AM (IST)
R Pratibha	prathibhajavadala@gmail.com	9392363263	1 Year Wordpress Hosting	18/07/2026 9:44 AM (IST)
Pavani deepthi	pavanideepthi321@gmail.com	9606776736	1 Year Wordpress Hosting	18/07/2026 9:24 AM (IST)
chayapuram swarnalatha	chayapuramswarnalatha@gmail.com	9490084723	1 Year Wordpress Hosting	18/07/2026 9:07 AM (IST)
SONY UPPALA	mails2sony@gmail.com	9704976363	1 Year Wordpress Hosting	18/07/2026 7:32 AM (IST)
Venu Gopal Reddy Gutam	venugutam@gmail.com	8498861566	4 Years Wordpress Hosting	18/07/2026 7:14 AM (IST)
GAIKWAD DEVIDAS	gaikwaddevidas987@gmail.com	7816098090	1 Year Wordpress Hosting	18/07/2026 7:14 AM (IST)
ATTOTA KAVITHA	kavitha.attota@gmail.com	7993004911	1 Year Wordpress Hosting	18/07/2026 7:12 AM (IST)
Peram Venkateswara Reddy	welcomepvreddy@gmail.com	8892351729	1 Year Wordpress Hosting	18/07/2026 7:08 AM (IST)
SURYA K	vfxsurya@gmail.com	9989743477	4 Years Wordpress Hosting	18/07/2026 7:07 AM (IST)
Pothani Sudhakar	sudhakarpothani@gmail.com	9052252253	1 Year Wordpress Hosting	18/07/2026 7:07 AM (IST)
Vani B	vanibmoh@gmail.com	2165719439	1 Year Wordpress Hosting	18/07/2026 6:18 AM (IST)
Sridhar B	sridharbair@gmail.com	9849858513	4 Years Wordpress Hosting	18/07/2026 12:41 AM (IST)
Anitha Maheshkumar Kotwal	tejaswiniadhi48@gmail.com	8341230964	1 Year Wordpress Hosting	17/07/2026 8:37 PM (IST)
Lahari Designers	laharidesigners@gmail.com	9949824400	4 Years Wordpress Hosting	17/07/2026 8:23 PM (IST)
CH Sravani	chsravani131@gmail.com	9963249982	1 Year Wordpress Hosting	17/07/2026 7:45 PM (IST)
Kondru Wilson	kondruwilson@gmail.com	9949383647	1 Year Wordpress Hosting	17/07/2026 7:44 PM (IST)
Venkat K	vksp2022@gmail.com	8121113388	1 Year Wordpress Hosting	17/07/2026 7:44 PM (IST)
MV Swapna	pogakuswapna5@gmail.com	7013577239	1 Year Wordpress Hosting	17/07/2026 7:44 PM (IST)
Bhanu Katabatthula	katabatthulabhanu@gmail.com	8179631666	4 Years Wordpress Hosting	17/07/2026 7:44 PM (IST)
NAGESHWAR ANDLAPUDI	naagraj21@gmail.com	9989690702	1 Year Wordpress Hosting	17/07/2026 7:44 PM (IST)
renukamandapuram	renukamandapuram1986@gmail.com	8688601278	1 Year Wordpress Hosting	17/07/2026 7:44 PM (IST)
Vimala B	vimalareddy3030@gmail.com	7893324748	1 Year Wordpress Hosting	17/07/2026 7:44 PM (IST)
Nanith Reddy	mnanith1234@gmail.com	9502201839	4 Years Wordpress Hosting	17/07/2026 7:43 PM (IST)
Burma Saritha	sarithaburma@gmail.com	6305730146	1 Year Wordpress Hosting	17/07/2026 7:43 PM (IST)
Geetha Lakshmi	lakshmi.bfa@gmail.com	9652064836	4 Years Wordpress Hosting	17/07/2026 7:42 PM (IST)
Sindhu	pendemsindhunag@gmail.com	8919757905	1 Year Wordpress Hosting	17/07/2026 7:42 PM (IST)
Jyothi chepyala	aletijyothireddy@gmail.com	7989786407	1 Year Wordpress Hosting	17/07/2026 7:42 PM (IST)
V Lakshmi	v.lakshmi439@gmail.com	6281163335	1 Year Wordpress Hosting	17/07/2026 7:42 PM (IST)
ChabalaDevika	devikachabala07620@gmail.com	8247800059	1 Year Wordpress Hosting	17/07/2026 7:42 PM (IST)
Siva chaithanya i	chanikyachaithra@gmail.com	7981588939	1 Year Wordpress Hosting	17/07/2026 7:41 PM (IST)
Hari BABU Mutchakala	mutchakala@gmail.com	9398618539	4 Years Wordpress Hosting	17/07/2026 7:41 PM (IST)
Bhuvaneswari	bhuvanavk2001@gmail.com	9441915094	1 Year Wordpress Hosting	17/07/2026 7:41 PM (IST)
Boppi Usha Rani	ushaivy123@gmail.com	8466890585	1 Year Wordpress Hosting	17/07/2026 7:41 PM (IST)
Pravalika Routhu	pravalikarouthu12@gmail.com	9640259477	1 Year Wordpress Hosting	17/07/2026 7:41 PM (IST)
Rajesh balabhadra	rajeshnarayana185@gmail.com	9284116701	1 Year Wordpress Hosting	17/07/2026 7:41 PM (IST)
Bhanumathi	banumati9676@gmail.com	9381080740	1 Year Wordpress Hosting	17/07/2026 7:40 PM (IST)
Mahammed	nevergiveupalliswell4@gmail.com	8143811645	1 Year Wordpress Hosting	17/07/2026 7:40 PM (IST)
Challuri Vijay kumar	challuri.iict@gmail.com	768457042	4 Years Wordpress Hosting	17/07/2026 7:40 PM (IST)
Vasavi Yada	vasaviyada06@gmail.com	9502621626	1 Year Wordpress Hosting	17/07/2026 7:40 PM (IST)
Neeraja Koigoora	neerajakoigoora98@gmail.com	9640691280	1 Year Wordpress Hosting	17/07/2026 7:40 PM (IST)
KORUPOLU PRADEEP KUMAR	pradeepkumarkorupolu@gmail.com	9542130377	4 Years Wordpress Hosting	17/07/2026 7:40 PM (IST)
kadali hari prasad	prasadkadali73@gmail.com	9908981484	1 Year Wordpress Hosting	17/07/2026 7:40 PM (IST)
vassu vasantha	vasanthavassu016@gmail.com	7207134921	1 Year Wordpress Hosting	17/07/2026 7:35 PM (IST)
Chappidi vijaya lakshmi	vijayavardhan9999@gmail.com	8309872276	1 Year Wordpress Hosting	17/07/2026 7:32 PM (IST)
Ch Laxmi anil	laxmigopikach@gmail.com	9247523444	1 Year Wordpress Hosting	17/07/2026 7:32 PM (IST)
Anjana Lahuri	anjanalahuri82@gmail.com	9492468967	1 Year Wordpress Hosting	17/07/2026 7:23 PM (IST)
Suneeta Ravella	joy122516@gmail.com	763889399	1 Year Wordpress Hosting	17/07/2026 7:12 PM (IST)
Kondapaneni Kholavecha Sridhar	ktvnaidu@gmail.com	9390048902	1 Year Wordpress Hosting	17/07/2026 7:05 PM (IST)
Mahendergoud	mahendergoud786@gmail.com	8522034439	1 Year Wordpress Hosting	17/07/2026 6:41 PM (IST)
Kondapaneni Thirumala Venu Gopal Naidu	ktvnaidu75@gmail.com	8186878535	4 Years Wordpress Hosting	17/07/2026 6:05 PM (IST)
Anuradha	anuradha63540@gmail.com	9502759499	1 Year Wordpress Hosting	17/07/2026 5:41 PM (IST)
K Revathi	revathikuntrapakam16@gmail.com	9441834445	1 Year Wordpress Hosting	17/07/2026 5:24 PM (IST)
sharada	sharada.devaraya@gmail.com	6309764941	1 Year Wordpress Hosting	17/07/2026 4:41 PM (IST)
Vani	vanikothapa@gmail.com	9550313006	1 Year Wordpress Hosting	17/07/2026 4:35 PM (IST)
Kota karunakar	karunakarkota781@gmail.com	9866150369	1 Year Wordpress Hosting	17/07/2026 3:56 PM (IST)
K V Vijaya Kumar	vijay4roja@gmail.com	9866672720	1 Year Wordpress Hosting	17/07/2026 3:44 PM (IST)
K GOVINDARAJULU REDDY	greddy.kulabali@gmail.com	9949588852	4 Years Wordpress Hosting	17/07/2026 2:51 PM (IST)
Battini Krishnanjaneyulu	krishnabattini46@gmail.com	8187835984	1 Year Wordpress Hosting	17/07/2026 1:38 PM (IST)
m shivalingam	lingamgoud100@gmail.com	8074884218	1 Year Wordpress Hosting	17/07/2026 1:10 PM (IST)
Haritha	haritha.kr@gmail.com	8884002432	1 Year Wordpress Hosting	17/07/2026 12:56 PM (IST)
Bhanu Teja vaddi	bhanusumanreddy22@gmail.com	8919692936	1 Year Wordpress Hosting	17/07/2026 11:48 AM (IST)
Pendem Harikrishna	pendemh142@gmail.com	9948781300	1 Year Wordpress Hosting	17/07/2026 11:14 AM (IST)
Sravani	sravanimanupati39@gmail.com	9059347909	1 Year Wordpress Hosting	17/07/2026 10:56 AM (IST)
P venkatanna	pvenkatana39@gmail.com	8309125963	1 Year Wordpress Hosting	17/07/2026 10:54 AM (IST)
Sravanthi	srikanthboddula999@gmail.com	8179803019	1 Year Wordpress Hosting	17/07/2026 9:27 AM (IST)
shivala	shivalaxmipatlolla@gmail.com	9441943790	1 Year Wordpress Hosting	17/07/2026 7:38 AM (IST)
Kiranmai Paidam	kiranmaipaidam@gmail.com	7802083545	1 Year Wordpress Hosting	17/07/2026 6:51 AM (IST)
Swapna V	morryswapna@yahoo.com	9393041312	1 Year Wordpress Hosting	17/07/2026 6:45 AM (IST)
gattaiah jolam	jolamgattaiah@gmail.com	9491653336	1 Year Wordpress Hosting	17/07/2026 6:42 AM (IST)
Mariyamma	ymary0701@gmail.com	8465091313	1 Year Wordpress Hosting	17/07/2026 6:41 AM (IST)
Lalitha Rajeswari M	lalita.micro@gmail.com	9884817890	1 Year Wordpress Hosting	17/07/2026 6:40 AM (IST)
Nagaraju Devara Vemuluri	happydaystours9@gmail.com	9848705777	4 Years Wordpress Hosting	17/07/2026 6:40 AM (IST)
subash boddupally	subashboddupally@gmail.com	9848575332	1 Year Wordpress Hosting	17/07/2026 6:40 AM (IST)
Gandikota Vakula Devi	evakuladevi@gmail.com	9676813576	1 Year Wordpress Hosting	17/07/2026 6:40 AM (IST)
S sukumar	sukumarsakamuri@gmail.com	9989648705	4 Years Wordpress Hosting	17/07/2026 6:39 AM (IST)
Rachamalla lakshmi	lakshmirachamalla1990@gmail.com	7995623021	1 Year Wordpress Hosting	17/07/2026 6:38 AM (IST)
N Keerthi	kirthisharma51@gmail.com	8555994577	4 Years Wordpress Hosting	17/07/2026 6:38 AM (IST)
Lakshmi Pusapati	lakshmipusapati1998@gmail.com	9494628754	1 Year Wordpress Hosting	17/07/2026 6:37 AM (IST)
D Narasimha DND	ddnndd2010@gmail.com	9912366941	1 Year Wordpress Hosting	17/07/2026 6:37 AM (IST)
Neeraja Bellamkonda	bellamkondaneeraja6@gmail.com	8985966929	1 Year Wordpress Hosting	17/07/2026 6:37 AM (IST)
Harsha Prints	harshaprints@gmail.com	9912333099	1 Year Wordpress Hosting	17/07/2026 6:37 AM (IST)
SONTI SRINIVASARAO	sontisrinivasarao123@gmail.com	9550027210	4 Years Wordpress Hosting	17/07/2026 6:37 AM (IST)
Kapu Hemalatha	hemalathahema411@gmail.com	8639052833	1 Year Wordpress Hosting	17/07/2026 6:37 AM (IST)
Shyam	venkatsvkdr09@gmail.com	8639693011	4 Years Wordpress Hosting	17/07/2026 6:36 AM (IST)
ramesh jindam	rameshjindamrl@gmail.com	9247457905	1 Year Wordpress Hosting	17/07/2026 6:36 AM (IST)
Neeraja Raguri	neerajahr21@gmail.com	7586581629	4 Years Wordpress Hosting	17/07/2026 6:36 AM (IST)
BHIKSHAPATHI B	aaryabhikshu1989@gmail.com	9347135484	1 Year Wordpress Hosting	17/07/2026 6:36 AM (IST)
korna madhavi	madhavigarika@gmail.com	9052473999	1 Year Wordpress Hosting	17/07/2026 6:36 AM (IST)
Balakrishna Paspula	psbalu.134@gmail.com	9281484965	4 Years Wordpress Hosting	17/07/2026 6:36 AM (IST)
kailasarao toyaka	kailashtoyaka@gmail.com	8106707421	1 Year Wordpress Hosting	17/07/2026 6:36 AM (IST)
Rajyalaxmi Adusumalli	raji.jun15@gmail.com	468350909	4 Years Wordpress Hosting	17/07/2026 6:36 AM (IST)
Pothani Surendra	surendra@srunique.com	8489933242	1 Year Wordpress Hosting	17/07/2026 6:36 AM (IST)
Naga Lakshmi	ballenagalakshmi@gmail.com	9640564727	4 Years Wordpress Hosting	17/07/2026 6:36 AM (IST)
Mohammad Siraj	sirajwgl1972@gmail.com	9849818062	4 Years Wordpress Hosting	17/07/2026 6:35 AM (IST)
Bharath Kumar Reddy C	chilumurb@gmail.com	9885900580	1 Year Wordpress Hosting	17/07/2026 6:35 AM (IST)
Kola Blessy	kolablessyble@gmail.com	7013935007	1 Year Wordpress Hosting	17/07/2026 6:35 AM (IST)
Swetha	swetha.dtns@gmail.com	435138380	4 Years Wordpress Hosting	17/07/2026 6:35 AM (IST)
Sunitha Peravali	sunithaperavali2@gmail.com	8897720202	1 Year Wordpress Hosting	17/07/2026 6:35 AM (IST)
gangadhar	dolphingifting@gmail.com	9652030404	1 Year Wordpress Hosting	17/07/2026 6:34 AM (IST)
Priyanka	chinthakayalappriyankaa@gmail.com	8143237896	1 Year Wordpress Hosting	17/07/2026 6:34 AM (IST)
Sirisha Kalumuri	sirisha.ammulu433@gmail.com	9840286291	4 Years Wordpress Hosting	17/07/2026 6:34 AM (IST)`;

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

const SPANEL_API_URL = process.env.SPANEL_API_URL;
const SPANEL_API_TOKEN = process.env.SPANEL_API_TOKEN;

// Nodemailer transport settings
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

function getUniqueUsername(emailPrefix, db) {
  let base = emailPrefix.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  if (base.length < 3) base = (base + 'usr').slice(0, 8);
  let current = base;
  let suffix = 1;
  while (true) {
    const row = db.prepare('SELECT id FROM provisioning_logs WHERE username = ?').get(current);
    if (!row) {
      return current;
    }
    const suffixStr = String(suffix);
    current = base.slice(0, 8 - suffixStr.length) + suffixStr;
    suffix++;
  }
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Subject and HTML Template creator
function createEmailTemplate(clientName, panelUrl, username, password, serverIp, yourWebsite) {
  const emailHtml = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; color: #333; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); border: 1px solid #eee;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #0070f3; margin: 0; font-size: 28px;">Welcome to DeploidX!</h1>
          <p style="color: #666; font-size: 16px;">Building the future together 🚀</p>
        </div>
        
        <p style="font-size: 16px; line-height: 1.6;">Hi <strong>${clientName}</strong>,</p>
        
        <p style="font-size: 16px; line-height: 1.6;">Welcome to DeploidX! Your hosting account has been successfully set up and is ready to use.</p>
        
        <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 25px 0;">
          <h2 style="font-size: 18px; margin-top: 0; color: #222; border-bottom: 2px solid #0070f3; display: inline-block; padding-bottom: 5px;">🔐 Control Panel Access</h2>
          <p style="margin: 15px 0 8px 0;"><strong>URL:</strong> <a href="${panelUrl}" style="color: #0070f3; text-decoration: none;">${panelUrl}</a></p>
          <p style="margin: 8px 0;"><strong>Username:</strong> ${username}</p>
          <p style="margin: 8px 0;"><strong>Password:</strong> ${password}</p>
        </div>
        
        <div style="margin: 25px 0;">
          <h2 style="font-size: 18px; color: #222;">🌐 Name Servers</h2>
          <p style="font-size: 14px; color: #666; margin-bottom: 10px;">Please point your domain nameservers to:</p>
          <ul style="list-style: none; padding-left: 0;">
            <li style="padding: 5px 0; font-family: monospace; color: #0070f3;">• ns1.cloud-02951c.managed-vps.net</li>
            <li style="padding: 5px 0; font-family: monospace; color: #0070f3;">• ns2.cloud-02951c.managed-vps.net</li>
          </ul>
        </div>
        
        <div style="background-color: #fff9e6; border-left: 4px solid #ffcc00; padding: 15px; margin: 25px 0; border-radius: 4px;">
          <h2 style="font-size: 18px; margin-top: 0; color: #856404;">📌 Alternative: A Record Pointing</h2>
          <p style="margin: 10px 0;"><strong>IP Address:</strong> <span style="font-family: monospace; background: #eee; padding: 2px 6px; border-radius: 4px;">${serverIp}</span></p>
          <p style="font-size: 14px; margin-bottom: 0; line-height: 1.5;">👉 If you cannot update nameservers or if they are not working, you can directly update the <strong>A Record</strong> of your domain to point to <strong>${serverIp}</strong> with your domain provider.</p>
        </div>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <h3 style="font-size: 16px; margin-bottom: 10px;">💬 Need Help?</h3>
          <p style="font-size: 14px; color: #666;">Our support team is available 24/7 on WhatsApp: <a href="https://wa.me/919591849584" style="color: #0070f3; text-decoration: none; font-weight: bold;">+91 95918 49584</a></p>
        </div>
        
        <div style="margin-top: 40px; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
          <p style="font-size: 16px; margin-bottom: 5px;">Best regards,</p>
          <p style="font-size: 18px; font-weight: bold; margin: 0;">Team DeploidX</p>
          <p style="font-size: 14px; color: #0070f3; margin-top: 10px;"><a href="https://${yourWebsite}" style="color: #0070f3; text-decoration: none;">${yourWebsite}</a></p>
        </div>
      </div>
  `;
  const textBody = `Hi ${clientName},\n\nWelcome to DeploidX! Your hosting account has been successfully set up.\n\nControl Panel Access:\nURL: ${panelUrl}\nUsername: ${username}\nPassword: ${password}\n\nName Servers:\nns1.cloud-02951c.managed-vps.net\nns2.cloud-02951c.managed-vps.net\n\nAlternative: A Record Pointing IP: ${serverIp} (Update A record if nameservers are not working/cannot be changed).\n\nBest regards,\nTeam DeploidX\n${yourWebsite}`;
  return { html: emailHtml, text: textBody };
}

async function sendWelcomeEmail(to, clientName, username, password, serverIp, yourWebsite) {
  const panelUrl = 'https://cloud-02951c.managed-vps.net/spanel/';
  const templates = createEmailTemplate(clientName, panelUrl, username, password, serverIp, yourWebsite);
  
  const info = await transporter.sendMail({
    from: `"DeploidX Support" <${process.env.SMTP_FROM}>`,
    to,
    subject: `Welcome to DeploidX, ${clientName}! Account Ready`,
    text: templates.text,
    html: templates.html
  });
  return info.messageId;
}

function saveLogToDb(db, data) {
  const id = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const createdAt = new Date().toISOString();
  const insert = db.prepare(`
    INSERT INTO provisioning_logs (
      id, _id, createdAt, "to", clientName, panelUrl, username, password,
      serverIp, yourWebsite, domain, phone, spanelStatus, spanelError, emailStatus, mangoName, createdBy, batchId
    ) VALUES (
      @id, @_id, @createdAt, @to, @clientName, @panelUrl, @username, @password,
      @serverIp, @yourWebsite, @domain, @phone, @spanelStatus, @spanelError, @emailStatus, @mangoName, @createdBy, @batchId
    )
  `);
  
  insert.run({
    id,
    _id: id,
    createdAt,
    to: data.to,
    clientName: data.clientName,
    panelUrl: data.panelUrl,
    username: data.username,
    password: data.password,
    serverIp: data.serverIp,
    yourWebsite: data.yourWebsite,
    domain: data.domain,
    phone: data.phone,
    spanelStatus: data.spanelStatus,
    spanelError: data.spanelError,
    emailStatus: data.emailStatus,
    mangoName: data.mangoName,
    createdBy: 'system',
    batchId: data.batchId
  });
}

async function processSingleRecord(record, batchId, idx, total) {
  console.log(`\n[${idx}/${total}] Processing: ${record.name} (${record.email})`);
  
  // Clean prefix and username
  const emailPrefix = record.email.split('@')[0].replace(/[^a-zA-Z]/g, '');
  const username = getUniqueUsername(emailPrefix, db);
  const password = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + '!';
  
  // Package name determination
  let packageName = 'WordPressTurbolitePlan1Year';
  if (record.plan.toLowerCase().includes('4 year') || record.plan.toLowerCase().includes('4-year')) {
    packageName = 'WordPressTurboPlan4Year';
  }
  
  console.log(`- Username chosen: ${username}`);
  
  const postDataParams = {
    token: SPANEL_API_TOKEN,
    action: 'accounts/wwwacct',
    username: username,
    password: password,
    quota: '10240',
    inodes: '10000',
    emails: '0',
    databases: '0',
  };
  if (packageName) {
    postDataParams['package'] = packageName;
  }
  
  const postData = new URLSearchParams(postDataParams);
  postData.append('permissions[email]', 'all');
  postData.append('permissions[domain][]', 'domains');
  postData.append('permissions[domain][]', 'redirects');
  
  let spanelStatus = 'success';
  let spanelError = '';
  let serverIp = '213.163.199.230';
  let autoDomain = '';
  
  try {
    const response = await fetch(SPANEL_API_URL, {
      method: 'POST',
      body: postData,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error(`Invalid JSON SPanel response: ${text.slice(0, 100)}`);
    }
    
    if (data.result === 'success' || data.status === 'success') {
      serverIp = data.data?.ip || serverIp;
      autoDomain = data.data?.domain || '';
      console.log(`- SPanel Success! Domain: ${autoDomain}, IP: ${serverIp}`);
    } else {
      let errStr = data.msg || data.message || 'SPanel creation failed';
      if (Array.isArray(errStr)) errStr = errStr.join(' ');
      if (typeof errStr === 'object') errStr = JSON.stringify(errStr);
      errStr = errStr.replace(/<[^>]*>?/gm, '');
      throw new Error(errStr);
    }
  } catch (err) {
    spanelStatus = 'failed';
    spanelError = err.message;
    console.error(`- SPanel Error: ${spanelError}`);
  }
  
  let emailStatus = 'skipped';
  if (spanelStatus === 'success') {
    try {
      console.log(`- Sending welcome email with ns1/ns2.cloud-02951c.managed-vps.net to ${record.email}...`);
      const msgId = await sendWelcomeEmail(record.email, record.name, username, password, serverIp, autoDomain);
      emailStatus = 'sent';
      console.log(`- Email sent successfully! Msg ID: ${msgId}`);
    } catch (mailErr) {
      emailStatus = 'failed';
      console.error(`- Welcome email dispatch failed: ${mailErr.message}`);
    }
  }
  
  // Save log entry to DB (will count towards earnings)
  try {
    saveLogToDb(db, {
      to: record.email,
      clientName: record.name,
      panelUrl: 'https://cloud-02951c.managed-vps.net/spanel/',
      username: username,
      password: password,
      serverIp: serverIp,
      yourWebsite: autoDomain || '',
      domain: autoDomain || '',
      phone: record.phone,
      spanelStatus,
      spanelError,
      emailStatus,
      mangoName: record.plan,
      batchId: batchId
    });
    console.log(`- Database record saved successfully.`);
  } catch (dbErr) {
    console.error(`- Database save failed: ${dbErr.message}`);
  }
}

async function run() {
  const lines = rawInput.split('\n').map(l => l.trim()).filter(Boolean);
  const parsed = [];
  const seenEmails = new Set();

  for (const line of lines) {
    const parts = line.split('\t').map(p => p.trim());
    if (parts.length < 4) continue;
    const [name, email, phone, plan] = parts;
    if (!email || !email.includes('@')) continue;
    
    const normEmail = email.toLowerCase();
    if (seenEmails.has(normEmail)) continue;
    seenEmails.add(normEmail);
    
    parsed.push({ name, email, phone, plan });
  }

  const toProcess = [];
  for (const record of parsed) {
    const existing = db.prepare('SELECT id FROM provisioning_logs WHERE LOWER(TRIM("to")) = ? AND spanelStatus = \'success\'').get(record.email.toLowerCase());
    if (!existing) {
      toProcess.push(record);
    }
  }

  console.log(`Starting bulk provisioning for ${toProcess.length} accounts...`);
  const batchId = `batch_bulk_script_${Date.now()}`;
  
  for (let i = 0; i < toProcess.length; i++) {
    await processSingleRecord(toProcess[i], batchId, i + 1, toProcess.length);
    // 3 second sleep delay between accounts
    await sleep(3000);
  }
  
  console.log('\n--- Bulk Provisioning Completed ---');
  db.close();
}

run().catch(console.error);
