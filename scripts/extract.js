import unzipper from 'unzipper';

const zipUrl = 'https://v0chat-agent-data-prod.s3.us-east-1.amazonaws.com/vm-binary/Iv1jyexLvWd/441b953ff66a1b301791257d3c068fda41bd7d9d38ffc850b8902755135d0635.zip?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=AKIA52KF4VHQDTZ5RDMT%2F20260316%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20260316T124313Z&X-Amz-Expires=3600&X-Amz-Signature=ceaba2c9d238b1ecd4b4b0b32b08741181b731f3e414841fd9ac7ce366786a9b&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject';

async function extract() {
  console.log('Fetching zip from URL...');
  const response = await fetch(zipUrl);
  const buffer = await response.arrayBuffer();
  
  console.log('Parsing zip...');
  const directory = await unzipper.Open.buffer(Buffer.from(buffer));
  
  // Read and print contents of key files
  const textFiles = ['index.html', 'index.css', 'index.js', 'README.md'];
  
  for (const file of directory.files) {
    const fileName = file.path.split('/').pop();
    if (textFiles.includes(fileName)) {
      const content = await file.buffer();
      console.log('\n=== ' + file.path + ' ===\n');
      console.log(content.toString('utf8'));
    }
  }
}

extract().catch(console.error);
