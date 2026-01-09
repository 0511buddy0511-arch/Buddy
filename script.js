// Buddy - Rule-Based Coding Assistant
// No AI or external APIs - fully offline

// Default code
const defaultCode = {
  html: `<!DOCTYPE html>
<html>
<head>
  <title>My Page</title>
</head>
<body>
  <h1>Hello, World!</h1>
  <p>Welcome to Buddy!</p>
  <button onclick="sayHi()">Click Me</button>
</body>
</html>`,
  css: `body {
  font-family: Arial, sans-serif;
  padding: 20px;
  background: #f0f0f0;
}

h1 {
  color: #333;
}

button {
  padding: 10px 20px;
  background: #a855f7;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

button:hover {
  background: #9333ea;
}`,
  js: `function sayHi() {
  alert('Hello from Buddy!');
}`
};

// State
let code = { ...defaultCode };
let activeTab = 'html';
let currentErrors = [];

// DOM Elements
const codeEditor = document.getElementById('codeEditor');
const lineNumbers = document.getElementById('lineNumbers');
const previewFrame = document.getElementById('previewFrame');
const errorPanel = document.getElementById('errorPanel');
const errorList = document.getElementById('errorList');
const errorCount = document.getElementById('errorCount');
const buddyModal = document.getElementById('buddyModal');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');

// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    code[activeTab] = codeEditor.value;
    activeTab = tab.dataset.tab;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    codeEditor.value = code[activeTab];
    updateLineNumbers();
  });
});

// Update line numbers
function updateLineNumbers() {
  const lines = codeEditor.value.split('\n').length;
  lineNumbers.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('<br>');
}

// Sync scroll
codeEditor.addEventListener('scroll', () => {
  lineNumbers.scrollTop = codeEditor.scrollTop;
});

codeEditor.addEventListener('input', updateLineNumbers);

// Tab key support
codeEditor.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const start = codeEditor.selectionStart;
    const end = codeEditor.selectionEnd;
    codeEditor.value = codeEditor.value.substring(0, start) + '  ' + codeEditor.value.substring(end);
    codeEditor.selectionStart = codeEditor.selectionEnd = start + 2;
  }
});

// Run button
document.getElementById('runBtn').addEventListener('click', runCode);

// Reset button
document.getElementById('resetBtn').addEventListener('click', () => {
  code = { ...defaultCode };
  codeEditor.value = code[activeTab];
  updateLineNumbers();
  runCode();
});

// Buddy button
document.getElementById('buddyBtn').addEventListener('click', () => {
  buddyModal.classList.remove('hidden');
});

document.getElementById('closeModal').addEventListener('click', () => {
  buddyModal.classList.add('hidden');
});

// Close modal on outside click
buddyModal.addEventListener('click', (e) => {
  if (e.target === buddyModal) buddyModal.classList.add('hidden');
});

// Chat send
document.getElementById('sendBtn').addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendMessage();
});

// Quick questions
document.querySelectorAll('.quick-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    chatInput.value = btn.dataset.q;
    sendMessage();
  });
});

// Send message to Buddy
function sendMessage() {
  const question = chatInput.value.trim();
  if (!question) return;
  
  addMessage(question, 'user');
  chatInput.value = '';
  
  const response = getBuddyResponse(question);
  setTimeout(() => addMessage(response, 'buddy'), 300);
}

function addMessage(text, sender) {
  const div = document.createElement('div');
  div.className = `message ${sender}`;
  div.innerHTML = `
    <span class="avatar">${sender === 'buddy' ? '🐾' : '👤'}</span>
    <div class="bubble">${text}</div>
  `;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Rule-based Buddy responses
function getBuddyResponse(question) {
  const q = question.toLowerCase();
  
  // Error explanation
  if (q.includes('error') || q.includes('explain')) {
    if (currentErrors.length === 0) {
      return "Great news! Your code has no errors right now. Keep up the good work! 🎉";
    }
    let response = "Let me explain your errors:<br><br>";
    currentErrors.forEach((err, i) => {
      response += `<b>${i + 1}. ${err.title}</b><br>`;
      response += `Why: ${err.why}<br>`;
      response += `Fix: ${err.fix}<br><br>`;
    });
    return response;
  }
  
  // HTML questions
  if (q.includes('what is html')) {
    return "HTML stands for HyperText Markup Language. It's the skeleton of every webpage! You use <b>tags</b> like &lt;h1&gt;, &lt;p&gt;, and &lt;div&gt; to structure your content. Think of it as the bones of your website. 🦴";
  }
  if (q.includes('button')) {
    return "To add a button, use the &lt;button&gt; tag!<br><br><code>&lt;button&gt;Click me&lt;/button&gt;</code><br><br>You can make it do something with onclick:<br><code>&lt;button onclick=\"alert('Hi!')\"&gt;Click&lt;/button&gt;</code>";
  }
  if (q.includes('link') || q.includes('href')) {
    return "Use the &lt;a&gt; tag to create links:<br><br><code>&lt;a href=\"https://example.com\"&gt;Visit Site&lt;/a&gt;</code><br><br>The href attribute tells the browser where to go when clicked!";
  }
  if (q.includes('image') || q.includes('img')) {
    return "Add images with the &lt;img&gt; tag:<br><br><code>&lt;img src=\"photo.jpg\" alt=\"My photo\"&gt;</code><br><br>The src is the image path, and alt describes it for accessibility!";
  }
  if (q.includes('div')) {
    return "A &lt;div&gt; is like a container or box. You can put other elements inside it and style it with CSS:<br><br><code>&lt;div class=\"box\"&gt;<br>  &lt;p&gt;Content here&lt;/p&gt;<br>&lt;/div&gt;</code>";
  }
  if (q.includes('heading') || q.includes('h1') || q.includes('title')) {
    return "HTML has 6 heading levels, from &lt;h1&gt; (biggest) to &lt;h6&gt; (smallest):<br><br><code>&lt;h1&gt;Main Title&lt;/h1&gt;<br>&lt;h2&gt;Subtitle&lt;/h2&gt;<br>&lt;h3&gt;Section&lt;/h3&gt;</code>";
  }
  
  // CSS questions
  if (q.includes('what is css')) {
    return "CSS stands for Cascading Style Sheets. It's how you make websites look pretty! 🎨 You can change colors, fonts, sizes, layouts, and animations. HTML is the skeleton, CSS is the outfit!";
  }
  if (q.includes('color') || q.includes('colour')) {
    return "Change colors in CSS like this:<br><br><code>h1 {<br>  color: blue;<br>  background-color: #f0f0f0;<br>}</code><br><br>You can use names (red, blue), hex (#ff0000), or rgb(255, 0, 0)!";
  }
  if (q.includes('font')) {
    return "Style text with CSS font properties:<br><br><code>p {<br>  font-family: Arial, sans-serif;<br>  font-size: 16px;<br>  font-weight: bold;<br>}</code>";
  }
  if (q.includes('margin') || q.includes('padding')) {
    return "Margin is space OUTSIDE an element, padding is space INSIDE:<br><br><code>.box {<br>  margin: 20px;  /* outside */\n  padding: 10px; /* inside */\n}</code><br><br>Think of padding as cushioning inside a box, margin as the gap between boxes!";
  }
  if (q.includes('center')) {
    return "To center text: <code>text-align: center;</code><br><br>To center a div horizontally:<br><code>.box {<br>  margin: 0 auto;<br>  width: 300px;<br>}</code><br><br>For flexbox centering:<br><code>display: flex;<br>justify-content: center;<br>align-items: center;</code>";
  }
  if (q.includes('flexbox') || q.includes('flex')) {
    return "Flexbox makes layouts easy!<br><br><code>.container {<br>  display: flex;<br>  justify-content: center; /* horizontal */<br>  align-items: center; /* vertical */<br>  gap: 10px; /* spacing */<br>}</code>";
  }
  
  // JavaScript questions
  if (q.includes('what is javascript') || q.includes('what is js')) {
    return "JavaScript (JS) makes your website interactive! 🚀 It can respond to clicks, change content, validate forms, and so much more. HTML is the skeleton, CSS is the outfit, and JavaScript is the brain!";
  }
  if (q.includes('variable') || q.includes('let') || q.includes('const')) {
    return "Variables store data:<br><br><code>let name = 'Buddy';<br>const age = 5; // can't change<br>let score = 0;<br>score = 10; // can change</code><br><br>Use <b>const</b> for values that won't change, <b>let</b> for values that will!";
  }
  if (q.includes('function')) {
    return "Functions are reusable blocks of code:<br><br><code>function greet(name) {<br>  alert('Hello, ' + name);<br>}<br><br>greet('Buddy'); // Shows: Hello, Buddy</code>";
  }
  if (q.includes('alert')) {
    return "alert() shows a popup message:<br><br><code>alert('Hello!');</code><br><br>It's great for quick testing, but use sparingly in real apps!";
  }
  if (q.includes('click') || q.includes('onclick')) {
    return "Handle clicks with onclick or addEventListener:<br><br><code>&lt;button onclick=\"doSomething()\"&gt;Click&lt;/button&gt;</code><br><br>Or in JavaScript:<br><code>button.addEventListener('click', function() {<br>  alert('Clicked!');<br>});</code>";
  }
  if (q.includes('loop') || q.includes('for')) {
    return "Loops repeat code:<br><br><code>for (let i = 0; i < 5; i++) {<br>  console.log(i); // 0, 1, 2, 3, 4<br>}</code><br><br>This runs 5 times, with i going from 0 to 4!";
  }
  if (q.includes('array') || q.includes('list')) {
    return "Arrays store multiple values:<br><br><code>let fruits = ['apple', 'banana', 'orange'];<br>console.log(fruits[0]); // apple<br>fruits.push('grape'); // add item<br>console.log(fruits.length); // 4</code>";
  }
  if (q.includes('console') || q.includes('log')) {
    return "console.log() prints to the browser console (F12 to open):<br><br><code>console.log('Hello!');<br>console.log(myVariable);</code><br><br>Super useful for debugging!";
  }
  
  // General help
  if (q.includes('help') || q.includes('start') || q.includes('begin')) {
    return "Welcome to coding! Here's how to start:<br><br>1. <b>HTML</b> - Structure your page (headings, paragraphs, buttons)<br>2. <b>CSS</b> - Make it look nice (colors, fonts, layout)<br>3. <b>JavaScript</b> - Add interactivity (clicks, animations)<br><br>Try changing the code and click Run to see results!";
  }
  
  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return "Hey there! 👋 I'm Buddy, your coding companion. Ask me about HTML, CSS, or JavaScript, and I'll do my best to help!";
  }
  
  if (q.includes('thank')) {
    return "You're welcome! Happy coding! 🎉 Remember, every expert was once a beginner. Keep practicing!";
  }
  
  // Default response
  return "I'm not sure about that one! Try asking about:<br>• HTML tags (button, link, image, div)<br>• CSS styling (color, font, center, flexbox)<br>• JavaScript basics (variable, function, click, loop)<br><br>Or click 'Explain errors' if you have any issues!";
}

// Run code and check for errors
function runCode() {
  code[activeTab] = codeEditor.value;
  currentErrors = [];
  
  // Validate HTML
  const htmlErrors = validateHTML(code.html);
  currentErrors.push(...htmlErrors);
  
  // Validate CSS
  const cssErrors = validateCSS(code.css);
  currentErrors.push(...cssErrors);
  
  // Validate JavaScript
  const jsErrors = validateJS(code.js);
  currentErrors.push(...jsErrors);
  
  // Update preview
  const previewDoc = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${code.css}</style>
    </head>
    <body>
      ${extractBody(code.html)}
      <script>
        window.onerror = function(msg, url, line) {
          parent.postMessage({ type: 'runtime-error', message: msg, line: line }, '*');
          return true;
        };
        try {
          ${code.js}
        } catch(e) {
          parent.postMessage({ type: 'runtime-error', message: e.message }, '*');
        }
      </script>
    </body>
    </html>
  `;
  
  previewFrame.srcdoc = previewDoc;
  
  // Display errors
  displayErrors();
}

// Extract body content from HTML
function extractBody(html) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) return bodyMatch[1];
  // If no body tags, check if it's just content
  if (!html.includes('<html') && !html.includes('<head')) {
    return html;
  }
  return html.replace(/<html[^>]*>|<\/html>|<head[^>]*>[\s\S]*?<\/head>|<body[^>]*>|<\/body>|<!DOCTYPE[^>]*>/gi, '');
}

// HTML Validation
function validateHTML(html) {
  const errors = [];
  const voidTags = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'];
  const tagStack = [];
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9]*)[^>]*\/?>/g;
  let match;
  
  while ((match = tagRegex.exec(html)) !== null) {
    const fullTag = match[0];
    const tagName = match[1].toLowerCase();
    
    // Skip void tags and self-closing
    if (voidTags.includes(tagName) || fullTag.endsWith('/>')) continue;
    
    // Skip doctype, comments
    if (fullTag.startsWith('<!')) continue;
    
    if (fullTag.startsWith('</')) {
      // Closing tag
      if (tagStack.length === 0) {
        errors.push({
          type: 'html',
          severity: 'error',
          title: `Unexpected closing tag: </${tagName}>`,
          why: `You have a closing </${tagName}> tag without a matching opening <${tagName}> tag.`,
          fix: `Either add an opening <${tagName}> tag before it, or remove this closing tag if it's not needed.`
        });
      } else {
        const lastTag = tagStack.pop();
        if (lastTag !== tagName) {
          errors.push({
            type: 'html',
            severity: 'error',
            title: `Tag mismatch: expected </${lastTag}>, found </${tagName}>`,
            why: `You opened a <${lastTag}> tag but closed it with </${tagName}>. Tags must be closed in the correct order.`,
            fix: `Close <${lastTag}> first, then <${tagName}>. Check that all your tags are properly nested.`
          });
          tagStack.push(lastTag); // Put it back for further checking
        }
      }
    } else {
      // Opening tag
      tagStack.push(tagName);
    }
  }
  
  // Check for unclosed tags
  tagStack.forEach(tag => {
    errors.push({
      type: 'html',
      severity: 'error',
      title: `Unclosed tag: <${tag}>`,
      why: `The <${tag}> tag was opened but never closed.`,
      fix: `Add a closing </${tag}> tag at the appropriate place in your HTML.`
    });
  });
  
  return errors;
}

// CSS Validation
function validateCSS(css) {
  const errors = [];
  
  // Check brace balance
  const openBraces = (css.match(/{/g) || []).length;
  const closeBraces = (css.match(/}/g) || []).length;
  
  if (openBraces > closeBraces) {
    errors.push({
      type: 'css',
      severity: 'error',
      title: 'Missing closing brace }',
      why: `You have ${openBraces} opening braces but only ${closeBraces} closing braces.`,
      fix: 'Add the missing } at the end of your CSS rule block.'
    });
  } else if (closeBraces > openBraces) {
    errors.push({
      type: 'css',
      severity: 'error',
      title: 'Extra closing brace }',
      why: `You have ${closeBraces} closing braces but only ${openBraces} opening braces.`,
      fix: 'Remove the extra } or add the missing opening brace {.'
    });
  }
  
  // Try parsing with browser
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
  } catch (e) {
    if (!errors.length) { // Only add if we haven't already caught brace errors
      errors.push({
        type: 'css',
        severity: 'error',
        title: 'CSS Syntax Error',
        why: e.message || 'There is invalid syntax in your CSS.',
        fix: 'Check for missing semicolons, colons, or invalid property names.'
      });
    }
  }
  
  return errors;
}

// JavaScript Validation
function validateJS(js) {
  const errors = [];
  
  try {
    new Function(js);
  } catch (e) {
    let fix = 'Check your JavaScript syntax carefully.';
    
    if (e.message.includes('Unexpected token')) {
      fix = 'Look for missing brackets, parentheses, or semicolons near the error.';
    } else if (e.message.includes('Unexpected end')) {
      fix = 'You might be missing a closing bracket } or parenthesis ).';
    } else if (e.message.includes('is not defined')) {
      fix = 'Make sure you declared this variable with let, const, or var before using it.';
    }
    
    errors.push({
      type: 'js',
      severity: 'error',
      title: 'JavaScript Error',
      why: e.message,
      fix: fix
    });
  }
  
  return errors;
}

// Listen for runtime errors from preview
window.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'runtime-error') {
    currentErrors.push({
      type: 'js',
      severity: 'error',
      title: 'Runtime Error',
      why: e.data.message,
      fix: 'Check that all variables and functions are defined before you use them.'
    });
    displayErrors();
  }
});

// Display errors
function displayErrors() {
  if (currentErrors.length === 0) {
    errorPanel.classList.add('hidden');
    return;
  }
  
  errorPanel.classList.remove('hidden');
  errorCount.textContent = `${currentErrors.length} issue${currentErrors.length > 1 ? 's' : ''} found`;
  
  errorList.innerHTML = currentErrors.map(err => `
    <div class="error-item ${err.severity}">
      <div class="error-title">${err.type.toUpperCase()}: ${err.title}</div>
      <div class="error-why"><b>Why:</b> ${err.why}</div>
      <div class="error-fix"><b>Fix:</b> ${err.fix}</div>
    </div>
  `).join('');
}

// Initialize
codeEditor.value = code[activeTab];
updateLineNumbers();
runCode();
