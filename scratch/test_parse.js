
function testParse(quickInput) {
    if (quickInput.trim()) {
      const parts = quickInput.split(/\s+/).filter(p => p.trim());
      const emailIndex = parts.findIndex(p => p.includes('@'));
      
      if (emailIndex !== -1) {
        const name = parts.slice(0, emailIndex).join(' ');
        const email = parts[emailIndex];
        const phone = parts.slice(emailIndex + 1).join(' ');
        
        console.log('Input:', quickInput);
        console.log('Name:', name);
        console.log('Email:', email);
        console.log('Phone:', phone);
        console.log('---');
      } else {
        console.log('No email found in:', quickInput);
      }
    }
}

testParse("T Pratibha prathibha.tummala@gmail.com 8500221904");
testParse("John Doe <john.doe@example.com> 1234567890");
testParse("john.doe@example.com John Doe 1234567890");
testParse("Name: John Doe, Email: john@example.com, Phone: 1234567890");
