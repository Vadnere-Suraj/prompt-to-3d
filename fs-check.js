const fs = require('fs');
const path = require('path');

const sfPath = 'c:\\Projects\\prompt 3d draft 2\\public\\assets\\3d\\sanfrancisco\\Textures\\Textures\\SanFrancisco_Part-0.jpg';

console.log('Exists?', fs.existsSync(sfPath));

// Let's read the MTL file to see exactly what characters are at the end of the filename!
const mtlContent = fs.readFileSync('c:\\Projects\\prompt 3d draft 2\\public\\assets\\3d\\sanfrancisco\\SanFrancisco_City.OBJ\\SanFrancisco_City.mtl', 'utf8');

const lines = mtlContent.split('\n');
const line = lines.find(l => l.includes('map_Kd'));
console.log('Raw line bytes:', Buffer.from(line).toJSON().data);
console.log('Raw line string:', JSON.stringify(line));
