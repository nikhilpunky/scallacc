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

const SPANEL_API_URL = process.env.SPANEL_API_URL;
const SPANEL_API_TOKEN = process.env.SPANEL_API_TOKEN;

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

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

const rawInput = `Suresh Babu Raja Gopal madupuru	rajagopal.sureshbabu@yahoo.com	8790994975	4 Years Wordpress Hosting	19/07/2026 9:44 AM (IST)
Suresh Babu Raja Gopal madupuru	rajagopal.sureshbabu@yahoo.com	8790994975	1 Year Wordpress Hosting	19/07/2026 9:43 AM (IST)
M Jhansi	chadalavada.jhansi@gmail.com	9908181624	1 Year Wordpress Hosting	19/07/2026 9:31 AM (IST)
K Annapurna	annapurnakokkonda@gmail.com	9160516886	1 Year Wordpress Hosting	19/07/2026 9:23 AM (IST)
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
Sirisha Kalumuri	sirisha.ammulu433@gmail.com	9840286291	4 Years Wordpress Hosting	17/07/2026 6:34 AM (IST)
Cheedalla Rupalatha	cheedalla.rupa89@gmail.com	8374475812	1 Year Wordpress Hosting	17/07/2026 12:27 AM (IST)
Raju Panneru	rajupanneru1991@gmail.com	8978749132	1 Year Wordpress Hosting	16/07/2026 10:38 PM (IST)
lavanya k	lavanya.chand1@gmail.com	9703033360	1 Year Wordpress Hosting	16/07/2026 9:59 PM (IST)
Togiti priyanka	priyanaveen7799@gmail.com	81174296	1 Year Wordpress Hosting	16/07/2026 9:22 PM (IST)
Nagamani	nagamani.morusu@gmail.com	9884779978	1 Year Wordpress Hosting	16/07/2026 9:20 PM (IST)
Bhamidi PRASAD	bvrsssprasad@gmail.com	9666081718	1 Year Wordpress Hosting	16/07/2026 9:17 PM (IST)
A VINAY KARTHEEK	kartheek.adabala@gmail.com	9381116515	4 Years Wordpress Hosting	16/07/2026 9:15 PM (IST)
Shyamala	shyamalanallolla@gmail.com	9491125424	1 Year Wordpress Hosting	16/07/2026 9:12 PM (IST)
Rajeswari Vankam	rajeswari.vankam@gmail.com	9108655065	1 Year Wordpress Hosting	16/07/2026 9:10 PM (IST)
Raghavendra caterers	raghavndracaterers@gmail.com	9948610062	4 Years Wordpress Hosting	16/07/2026 5:14 PM (IST)
N Surya Narasinga Rao	suryanarasingarao@gmail.com	9347087167	1 Year Wordpress Hosting	15/07/2026 3:16 PM (IST)
Sri Naga Gowri Sarada Kurapati	srinagagowrisaradak@gmail.com	7702731199	4 Years Wordpress Hosting	13/07/2026 8:14 PM (IST)
raja revu	bhoj3r@yahoo.com	4039511001	4 Years Wordpress Hosting	13/07/2026 3:13 PM (IST)
Anil G	aniljginnarapu@gmail.com	9705886387	1 Year Wordpress Hosting	13/07/2026 12:06 PM (IST)
Uma Kumari	umakompelli68@gmail.com	8341106886	1 Year Wordpress Hosting	11/07/2026 8:17 AM (IST)
Giridhar S Vasudeva	vamsiramdigitals@gmail.com	9951290322	1 Year Wordpress Hosting	09/07/2026 7:49 PM (IST)
Prathima Venturi	prathimaventuri@gmail.com	8374194631	1 Year Wordpress Hosting	09/07/2026 10:40 AM (IST)
Siri Deepthi.k	sirideepthi0306@gmail.com	6281359629	1 Year Wordpress Hosting	08/07/2026 1:43 PM (IST)
Goutham N S	sudhigoutham@gmail.com	8073662772	4 Years Wordpress Hosting	07/07/2026 2:11 PM (IST)
Alekhya Jaggarju	jalekhya21@gmail.com	8778810877	1 Year Wordpress Hosting	07/07/2026 11:22 AM (IST)
Rameeza	shaikrameez7@gmail.com	9922672169	1 Year Wordpress Hosting	07/07/2026 9:31 AM (IST)
Roja Manga Devi	srinumangadevi6969@gmail.com	8121359489	4 Years Wordpress Hosting	07/07/2026 5:54 AM (IST)
Shireesha Pokala	prakash.siri@gmail.com	9046880301	4 Years Wordpress Hosting	07/07/2026 5:49 AM (IST)
V neeraja	neeraja.tunkoju@gmail.com	9848506200	1 Year Wordpress Hosting	06/07/2026 9:54 PM (IST)
Krishna Murthy	svgkm1990@gmail.com	9866429264	1 Year Wordpress Hosting	06/07/2026 9:29 PM (IST)
A Pramodh	akuthotapramodhkumar@gmail.com	8639380311	1 Year Wordpress Hosting	06/07/2026 8:55 PM (IST)
Y V Ramesh	official.yvkgroups@gmail.com	8248400518	4 Years Wordpress Hosting	06/07/2026 6:34 PM (IST)
Krishna veni	veni93239@gmail.com	9704312933	4 Years Wordpress Hosting	06/07/2026 3:01 PM (IST)
Prasanna	pidamarthiprasanna@gmail.com	6303991326	1 Year Wordpress Hosting	06/07/2026 12:34 PM (IST)
Geethanjali A V	geetha.avg@gmail.com	9440592865	1 Year Wordpress Hosting	06/07/2026 12:09 PM (IST)
Madhavi Gangula	itsmadhavi15@gmail.com	8099824847	1 Year Wordpress Hosting	06/07/2026 11:16 AM (IST)
Rajyalaxmi Banduchode	rajyalaxmibanduchode@gmail.com	7981838790	1 Year Wordpress Hosting	06/07/2026 9:43 AM (IST)
Kamatam Hari babu	hari.monaa@gmail.com	9399996143	1 Year Wordpress Hosting	06/07/2026 9:28 AM (IST)
Nalini	nalini57k@gmail.com	8519975378	1 Year Wordpress Hosting	06/07/2026 8:54 AM (IST)
K Bhagyasree	chaitu110712@gmail.com	7032264702	1 Year Wordpress Hosting	06/07/2026 8:53 AM (IST)
Pulugujju Bhavya sri	bhavyasripulugujju@gmail.com	9182471643	1 Year Wordpress Hosting	06/07/2026 8:53 AM (IST)
Annapurna Pasumarthy	annapurnasubrahmanyam6@gmail.com	9948582742	1 Year Wordpress Hosting	06/07/2026 8:53 AM (IST)
Divyasri	divyasribacchu@gmail.com	7382240329	1 Year Wordpress Hosting	06/07/2026 8:45 AM (IST)
Chandrakala	pallavinamala71@gmail.com	9703556952	1 Year Wordpress Hosting	06/07/2026 8:39 AM (IST)
Navitha Bathini	navitha.navi504@gmail.com	8074178935	1 Year Wordpress Hosting	06/07/2026 8:38 AM (IST)
Surya Kumari kalamati	suryakumarisape85@gmail.com	9515138269	1 Year Wordpress Hosting	06/07/2026 8:28 AM (IST)
Gopi	1999rajagopal9@gmail.com	7013231894	1 Year Wordpress Hosting	06/07/2026 8:28 AM (IST)
KASA NAVEEN KUMAR	naveenyuva9@gmail.com	490345452	1 Year Wordpress Hosting	06/07/2026 8:28 AM (IST)
Nimma Manasa	nimmamanasa91@gmail.com	9849508018	4 Years Wordpress Hosting	06/07/2026 8:27 AM (IST)
Latha Veludandi	lathaveludandi@yahoo.com	7325011311	4 Years Wordpress Hosting	06/07/2026 8:27 AM (IST)
DUDYALA RAMANJULU	srirammobiles971@gmail.com	8374320971	1 Year Wordpress Hosting	06/07/2026 8:15 AM (IST)
Raja hamsa vangala	hamsa.rajahamsa@gmail.com	9789958812	1 Year Wordpress Hosting	06/07/2026 8:14 AM (IST)
Gurunath Reddy Kaki	gurunathrr@gmail.com	9849700169	4 Years Wordpress Hosting	06/07/2026 8:13 AM (IST)
A Seshasailaja	assailaja25@gmail.com	9866551910	1 Year Wordpress Hosting	02/07/2026 3:29 PM (IST)
Ashwini	rashwinik5566@gmail.com	8310235086	4 Years Wordpress Hosting	02/07/2026 2:34 PM (IST)
sukanya	bodapuntisukanya@gmail.com	2017076876	4 Years Wordpress Hosting	02/07/2026 9:34 AM (IST)
E Subhashini	eddulasubhashini@gmail.com	9848606304	4 Years Wordpress Hosting	01/07/2026 3:07 PM (IST)
G.Ramadevi	galipallavi818@gmail.com	8187052070	1 Year Wordpress Hosting	01/07/2026 12:14 PM (IST)
Chandrasekhar	sekharmahadev89@gmail.com	9182823970	1 Year Wordpress Hosting	01/07/2026 9:05 AM (IST)
Meharsudha	mehersudha.kotte@gmail.com	9581777722	4 Years Wordpress Hosting	01/07/2026 8:27 AM (IST)
Usha Bharati	kalabharati.org@gmail.com	7135406310	4 Years Wordpress Hosting	01/07/2026 2:23 AM (IST)
Kanya Kumari	kanyanani0sg@gmail.com	9392375711	4 Years Wordpress Hosting	30/06/2026 2:39 PM (IST)
NVSuresh	jdatascience20@gmail.com	9581284923	4 Years Wordpress Hosting	30/06/2026 1:31 PM (IST)
One Nexus	onenexus789@gmail.com	8121359489	4 Years Wordpress Hosting	30/06/2026 10:17 AM (IST)
D NIRANJANI	niranjani2206@gmail.com	8897014282	1 Year Wordpress Hosting	28/06/2026 10:28 PM (IST)
Suresh Kumar M	sureshmsk125@gmail.com	9642676858	4 Years Wordpress Hosting	28/06/2026 8:08 AM (IST)
Roopa	vemularoopadimple@gmail.com	9618138149	4 Years Wordpress Hosting	27/06/2026 11:02 PM (IST)
SSSAIDIGITALCREATIONS	sssdigitalcreations@gmail.com	6304588310	1 Year Wordpress Hosting	27/06/2026 5:23 PM (IST)
Asha	alatha612@gmail.com	9951782430	1 Year Wordpress Hosting	27/06/2026 3:04 PM (IST)
Mounika Reddy A	mounikaasireddygari@gmail.com	8374060860	1 Year Wordpress Hosting	27/06/2026 12:34 PM (IST)
Rajashekhar	caraaj2017@gmail.com	9092482337	1 Year Wordpress Hosting	27/06/2026 9:31 AM (IST)
Mallapureddy Lavanyasri	mlavanya696@gmail.com	9369934261	1 Year Wordpress Hosting	27/06/2026 9:02 AM (IST)
KrishnaRavali	krishnaravalichary1207@gmail.com	8919216805	1 Year Wordpress Hosting	27/06/2026 8:54 AM (IST)
Sony Perumandla	laxmisony2010@gmail.com	9441646754	1 Year Wordpress Hosting	27/06/2026 8:54 AM (IST)
Sangeetha katthi	katthisangeetha@gmail.com	8008835192	1 Year Wordpress Hosting	27/06/2026 8:53 AM (IST)
Jamuna Naidu	jamunamarupudi@gmail.com	8660472996	1 Year Wordpress Hosting	27/06/2026 8:53 AM (IST)
T sunitha Thatineni	thatinenitsunitha@gmail.com	7670998591	1 Year Wordpress Hosting	27/06/2026 8:49 AM (IST)
R manjula	laxmimanjulalaxmimanjula16616@gmail.com	9676948747	1 Year Wordpress Hosting	27/06/2026 8:47 AM (IST)
Usha	vedasahaja@gmail.com	9573683300	4 Years Wordpress Hosting	17/06/2026 9:26 AM (IST)
Swetha	swetha23142@gmail.com	9014502230	1 Year Wordpress Hosting	12/06/2026 9:37 AM (IST)
Dr.Chaitanya	drchaitanyasrinivas@gmail.com	9290095501	4 Years Wordpress Hosting	12/06/2026 7:44 AM (IST)`;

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

async function run() {
  console.log('Parsing input...');
  const lines = rawInput.trim().split('\n');
  const records = [];
  lines.forEach(line => {
    const parts = line.split('\t');
    if (parts.length >= 4) {
      records.push({
        name: parts[0].trim(),
        email: parts[1].trim(),
        phone: parts[2].trim(),
        plan: parts[3].trim()
      });
    }
  });

  console.log(`Parsed ${records.length} records from raw input.`);

  // 1. Audit list check
  const alreadyExists = [];
  const missing = [];
  const uniqueKeysSeen = new Set();

  for (const rec of records) {
    const key = `${rec.email.toLowerCase()}|${rec.plan.toLowerCase()}`;
    if (uniqueKeysSeen.has(key)) {
      continue;
    }
    uniqueKeysSeen.add(key);

    const match = db.prepare('SELECT id, username, domain, spanelStatus, createdAt FROM provisioning_logs WHERE "to" = ? AND mangoName = ? AND spanelStatus = \'success\'').get(rec.email, rec.plan);
    if (match) {
      alreadyExists.push({ record: rec, dbRow: match });
    } else {
      missing.push(rec);
    }
  }

  console.log(`\nAudit Report:`);
  console.log(`- Unique Accounts: ${uniqueKeysSeen.size}`);
  console.log(`- Already Deployed & Active (Success in DB): ${alreadyExists.length}`);
  console.log(`- Missing or Failed Previously: ${missing.length}`);

  if (missing.length === 0) {
    console.log('\nAll unique accounts are already successfully provisioned. No actions required.');
    db.close();
    return;
  }

  const batchId = 'batch_' + Date.now();
  console.log(`\nStarting provisioning for ${missing.length} missing/failed accounts with batch: ${batchId}...`);

  let successCount = 0;
  let failedCount = 0;

  for (let i = 0; i < missing.length; i++) {
    const record = missing[i];
    console.log(`\n[${i + 1}/${missing.length}] Provisioning missing client: ${record.name} (${record.email})`);

    const emailPrefix = record.email.split('@')[0].replace(/[^a-zA-Z]/g, '');
    const username = getUniqueUsername(emailPrefix, db);
    const password = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + '!';
    
    let packageName = 'WordPressTurbolitePlan1Year';
    if (record.plan.toLowerCase().includes('4 year') || record.plan.toLowerCase().includes('4-year')) {
      packageName = 'WordPressTurboPlan4Year';
    }

    const postDataParams = {
      token: SPANEL_API_TOKEN,
      action: 'accounts/wwwacct',
      username: username,
      password: password,
      quota: '10240',
      inodes: '10000',
      emails: '0',
      databases: '0',
      package: packageName
    };

    const postData = new URLSearchParams(postDataParams);
    postData.append('permissions[email]', 'all');
    postData.append('permissions[domain][]', 'domains');
    postData.append('permissions[domain][]', 'redirects');

    let spanelStatus = 'success';
    let spanelError = '';
    let serverIp = '213.163.199.230';
    let autoDomain = '';

    // Robust fetch with retry
    let fetchSuccess = false;
    for (let retry = 1; retry <= 3; retry++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 seconds timeout

        const response = await fetch(SPANEL_API_URL, {
          method: 'POST',
          body: postData,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        const text = await response.text();
        const data = JSON.parse(text);

        if (data.result === 'success' || data.status === 'success') {
          serverIp = data.data?.ip || serverIp;
          autoDomain = data.data?.domain || '';
          fetchSuccess = true;
          break;
        } else {
          let errStr = data.msg || data.message || 'SPanel account creation error';
          if (Array.isArray(errStr)) errStr = errStr.join(' ');
          throw new Error(errStr);
        }
      } catch (err) {
        console.warn(`  Attempt ${retry}/3 failed: ${err.message}`);
        if (retry < 3) {
          await sleep(2000);
        } else {
          spanelStatus = 'failed';
          spanelError = err.message;
        }
      }
    }

    let emailStatus = 'skipped';
    if (spanelStatus === 'success' && fetchSuccess) {
      console.log(`- SPanel Success! Domain: ${autoDomain}`);
      try {
        console.log(`- Sending welcome email to ${record.email}...`);
        await sendWelcomeEmail(record.email, record.name, username, password, serverIp, autoDomain);
        emailStatus = 'sent';
        console.log(`- Welcome email sent successfully.`);
        successCount++;
      } catch (mailErr) {
        emailStatus = 'failed';
        console.error(`- Welcome email failed: ${mailErr.message}`);
        successCount++; // count as success since SPanel account is created
      }
    } else {
      failedCount++;
    }

    // Save Log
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
    } catch (dbErr) {
      console.error(`- DB Save Error: ${dbErr.message}`);
    }

    await sleep(2000);
  }

  console.log(`\n=== Batch Process Finished ===`);
  console.log(`Total New Provision Success: ${successCount}`);
  console.log(`Total New Provision Failed: ${failedCount}`);
  db.close();
}

run().catch(console.error);
