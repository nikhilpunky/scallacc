const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'data', 'db.sqlite');
const db = new Database(dbPath);

const rawInput = `Kondapaneni Kholavecha Sridhar	ktvnaidu@gmail.com	9390048902	1 Year Wordpress Hosting	17/07/2026 7:05 PM (IST)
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

// Parse records
const lines = rawInput.split('\n').map(l => l.trim()).filter(l => l.length > 0);
const parsedRecords = [];

for (const line of lines) {
  const parts = line.split('\t').map(p => p.trim());
  if (parts.length < 4) {
    console.warn(`Skipping invalid line: ${line}`);
    continue;
  }
  const name = parts[0];
  const email = parts[1];
  const phone = parts[2];
  const plan = parts[3];
  const dateStr = parts[4] || '';

  parsedRecords.push({
    name,
    email,
    phone,
    plan,
    dateStr
  });
}

console.log(`Parsed ${parsedRecords.length} accounts.`);

// Fetch existing logs from database
const existingLogs = db.prepare('SELECT * FROM provisioning_logs').all();

const emailStatusMap = {};
for (const log of existingLogs) {
  const emailLower = (log.to || '').trim().toLowerCase();
  if (emailLower) {
    if (!emailStatusMap[emailLower]) {
      emailStatusMap[emailLower] = [];
    }
    emailStatusMap[emailLower].push(log);
  }
}

const existingUsernames = new Set(
  existingLogs
    .map(log => (log.username || '').trim().toLowerCase())
    .filter(u => u.length > 0)
);

// We need to keep track of usernames we will assign in this batch to avoid self-collision
const reservedUsernames = new Set(existingUsernames);

const toCreate = [];
const skipped = [];

for (const record of parsedRecords) {
  const emailLower = record.email.trim().toLowerCase();
  
  // Check if there is already a successful provisioning log for this email
  const logsForEmail = emailStatusMap[emailLower] || [];
  const successfulLog = logsForEmail.find(log => log.spanelStatus === 'success');

  if (successfulLog) {
    skipped.push({
      record,
      reason: `Email already exists in system as a successful account (username: ${successfulLog.username}, domain: ${successfulLog.domain})`
    });
  } else {
    // Generate username
    const emailPrefix = emailLower.split('@')[0].replace(/[^a-zA-Z]/g, '');
    let baseUsername = emailPrefix.slice(0, 5);
    if (baseUsername.length < 3) {
      baseUsername = (baseUsername + 'user').slice(0, 5);
    }
    
    let username = baseUsername;
    let suffix = 1;
    while (reservedUsernames.has(username)) {
      const suffixStr = String(suffix);
      username = baseUsername.slice(0, 8 - suffixStr.length) + suffixStr;
      suffix++;
    }
    reservedUsernames.add(username);

    // Generate password
    const password = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4) + '!';

    // Determine package
    let packageName = '';
    if (record.plan.toLowerCase().includes('4 year') || record.plan.toLowerCase().includes('4-year')) {
      packageName = 'WordPressTurboPlan4Year';
    } else {
      packageName = 'WordPressTurbolitePlan1Year';
    }

    toCreate.push({
      ...record,
      username,
      password,
      domain: '',
      packageName
    });
  }
}

console.log(`\nStarting creation for ${toCreate.length} accounts...`);

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runProvisioning() {
  const batchId = `batch_bulk_${Date.now()}`;
  
  for (let i = 0; i < toCreate.length; i++) {
    const acc = toCreate[i];
    console.log(`\n[${i + 1}/${toCreate.length}] Processing ${acc.name} (${acc.email})...`);
    
    let spanelStatus = 'success';
    let spanelError = '';
    let serverIp = '213.163.199.230';
    let emailStatus = 'skipped';
    
    // 1. SPanel account creation via API
    try {
      console.log(`- Creating SPanel account: User: ${acc.username}, Domain: ${acc.domain}, Package: ${acc.packageName}`);
      const createRes = await fetch('http://localhost:6714/api/create-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: acc.domain,
          username: acc.username,
          password: acc.password,
          packageName: acc.packageName
        })
      });
      
      const createResult = await createRes.json();
      
      if (!createResult.success) {
        spanelStatus = 'failed';
        spanelError = createResult.error || 'Unknown SPanel error';
        console.error(`- SPanel creation failed: ${spanelError}`);
      } else {
        serverIp = createResult.data?.data?.ip || serverIp;
        const autoDomain = createResult.data?.data?.domain;
        if (autoDomain && (!acc.domain || acc.domain === '.')) {
          acc.domain = autoDomain;
        }
        console.log(`- SPanel creation success! Server IP: ${serverIp}, Domain: ${acc.domain}`);
      }
    } catch (err) {
      spanelStatus = 'failed';
      spanelError = err.message;
      console.error(`- SPanel creation fetch error: ${err.message}`);
    }
    
    // 2. Welcome Email Dispatch (only on spanel success)
    if (spanelStatus === 'success') {
      try {
        console.log(`- Sending welcome email to ${acc.email}...`);
        const emailRes = await fetch('http://localhost:6714/api/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: acc.email,
            clientName: acc.name,
            panelUrl: 'https://cloud-02951c.managed-vps.net/spanel/',
            username: acc.username,
            password: acc.password,
            serverIp: serverIp,
            yourWebsite: acc.domain || 'deploidx.com'
          })
        });
        
        const emailResult = await emailRes.json();
        if (emailResult.success) {
          emailStatus = 'sent';
          console.log(`- Welcome email sent successfully! Message ID: ${emailResult.messageId}`);
        } else {
          emailStatus = 'failed';
          console.error(`- Welcome email dispatch failed: ${emailResult.error}`);
        }
      } catch (err) {
        emailStatus = 'failed';
        console.error(`- Welcome email fetch error: ${err.message}`);
      }
    }
    
    // 3. Save log to SQLite DB
    try {
      console.log(`- Logging execution details to SQLite archive...`);
      const saveRes = await fetch('http://localhost:6714/api/db/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: acc.email,
          clientName: acc.name,
          panelUrl: 'https://cloud-02951c.managed-vps.net/spanel/',
          username: acc.username,
          password: acc.password,
          serverIp: serverIp,
          yourWebsite: acc.domain || 'deploidx.com',
          domain: acc.domain,
          phone: acc.phone,
          spanelStatus,
          spanelError,
          emailStatus,
          mangoName: acc.plan,
          createdBy: 'system',
          batchId
        })
      });
      const saveResult = await saveRes.json();
      if (saveResult.success) {
        console.log(`- Successfully archived with ID: ${saveResult.id}`);
      } else {
        console.error(`- Archiving failed: ${saveResult.error}`);
      }
    } catch (err) {
      console.error(`- Archiving fetch error: ${err.message}`);
    }
    
    // Delay between iterations to prevent SPanel rate limiting or overloading
    if (i < toCreate.length - 1) {
      console.log(`Waiting 5 seconds before the next account...`);
      await sleep(5000);
    }
  }
  
  console.log('\nAll provisionings completed!');
}

runProvisioning().catch(err => {
  console.error('Execution failed:', err);
});
