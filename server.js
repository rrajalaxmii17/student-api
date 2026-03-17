// server.js

const http = require('http');
const url = require('url');

let students = [];

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Helper function to send response
const sendResponse = (res, statusCode, data) => {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

// Helper function to parse body
const parseBody = (req, callback) => {
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });
  req.on('end', () => {
    callback(body ? JSON.parse(body) : {});
  });
};

// Validation function
const validateStudent = (student) => {
  const { name, email, course, year } = student;

  if (!name || !email || !course || year === undefined) {
    return 'All fields are required';
  }
  if (!emailRegex.test(email)) {
    return 'Invalid email format';
  }
  if (year < 1 || year > 4) {
    return 'Year must be between 1 and 4';
  }
  return null;
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method;

  // GET /students
  if (path === '/students' && method === 'GET') {
    return sendResponse(res, 200, { success: true, data: students });
  }

  // POST /students
  if (path === '/students' && method === 'POST') {
    return parseBody(req, (body) => {
      const error = validateStudent(body);
      if (error) {
        return sendResponse(res, 400, { success: false, message: error });
      }

      const newStudent = {
        id: Date.now().toString(),
        ...body
      };

      students.push(newStudent);
      sendResponse(res, 201, { success: true, data: newStudent });
    });
  }

  // Routes with ID (/students/:id)
  if (path.startsWith('/students/')) {
    const id = path.split('/')[2];
    const index = students.findIndex(s => s.id === id);

    // GET single student
    if (method === 'GET') {
      if (index === -1) {
        return sendResponse(res, 404, { success: false, message: 'Student not found' });
      }
      return sendResponse(res, 200, { success: true, data: students[index] });
    }

    // PUT update student
    if (method === 'PUT') {
      if (index === -1) {
        return sendResponse(res, 404, { success: false, message: 'Student not found' });
      }

      return parseBody(req, (body) => {
        const error = validateStudent(body);
        if (error) {
          return sendResponse(res, 400, { success: false, message: error });
        }

        students[index] = { id, ...body };
        sendResponse(res, 200, { success: true, data: students[index] });
      });
    }

    // DELETE student
    if (method === 'DELETE') {
      if (index === -1) {
        return sendResponse(res, 404, { success: false, message: 'Student not found' });
      }

      students.splice(index, 1);
      return sendResponse(res, 200, { success: true, message: 'Student deleted' });
    }
  }

  // 404 route
  sendResponse(res, 404, { success: false, message: 'Route not found' });
});

server.listen(3000, () => {
  console.log('Server running on port 3000');
});