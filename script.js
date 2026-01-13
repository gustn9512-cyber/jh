const fileInput = document.getElementById('file-input');
const fileUploadArea = document.getElementById('file-upload-area');
const fileNameDisplay = document.getElementById('file-name-display');
const uploadForm = document.getElementById('upload-form');
const submitBtn = document.getElementById('submit-btn');
const loader = document.getElementById('loader');
const statusMessage = document.getElementById('status-message');

// 이곳에 배포된 Google Apps Script의 웹 앱 URL을 입력해주세요!
// 예: "https://script.google.com/macros/s/AKfycbx.../exec"
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyNFszyppT5Ss5gtuszBYkxQug3uyoc398qVUQcQIUCrf2IFyKVst6Q_3Fgd5BZfx2r/exec"; 

// 파일 선택 시 이벤트
fileInput.addEventListener('change', handleFileSelect);

// Drag & Drop 이벤트
fileUploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    fileUploadArea.classList.add('dragover');
});

fileUploadArea.addEventListener('dragleave', () => {
    fileUploadArea.classList.remove('dragover');
});

fileUploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    fileUploadArea.classList.remove('dragover');
    
    if (e.dataTransfer.files.length > 0) {
        fileInput.files = e.dataTransfer.files;
        handleFileSelect();
    }
});

function handleFileSelect() {
    const file = fileInput.files[0];
    if (file) {
        fileNameDisplay.textContent = `선택된 파일: ${file.name}`;
    } else {
        fileNameDisplay.textContent = "";
    }
}

// 폼 제출 이벤트
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('student-name').value;
    const file = fileInput.files[0];

    if (!name) {
        alert("이름을 입력해주세요.");
        return;
    }
    if (!file) {
        alert("제출할 파일을 선택해주세요.");
        return;
    }

    if (SCRIPT_URL === "YOUR_SCRIPT_URL_HERE" || SCRIPT_URL === "") {
        alert("오류: 스크립트 URL이 설정되지 않았습니다. 사용설명서를 참고하여 URL을 설정해주세요.");
        return;
    }

    submitBtn.disabled = true;
    loader.style.display = 'block';
    statusMessage.textContent = "과제를 제출하는 중입니다...";
    statusMessage.className = "status-message";

    try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async function() {
            const base64Content = reader.result.split(',')[1];
            
            const payload = {
                name: name,
                filename: file.name,
                mimeType: file.type,
                fileContent: base64Content
            };

            // CORS 문제 해결을 위해 'no-cors' 모드를 사용할 경우 응답을 읽을 수 없음.
            // 대신 Apps Script가 JSONP 혹은 리다이렉트를 처리하거나,
            // fetch로 POST 요청을 보내고 text/json 응답을 기다림.
            
            // fetch 사용 (application/json)
            await fetch(SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', // Google Apps Script Web App post 요청은 no-cors가 일반적 (단, 응답 내용 확인 불가)
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            // no-cors 모드에서는 오류를 정확히 잡기 어렵지만, 완료된 것으로 간주
            loader.style.display = 'none';
            statusMessage.textContent = "과제 제출이 완료되었습니다! 🙇‍♂️";
            statusMessage.classList.add('success');
            submitBtn.disabled = false;
            uploadForm.reset();
            fileNameDisplay.textContent = "";
            
            // 3초 후 메시지 초기화
            setTimeout(() => {
                statusMessage.textContent = "";
                statusMessage.classList.remove('success');
            }, 3000);
        };
        
        reader.onerror = function (error) {
            throw new Error('File reading failed');
        };

    } catch (error) {
        console.error('Error:', error);
        loader.style.display = 'none';
        statusMessage.textContent = "제출 중 오류가 발생했습니다. 다시 시도해주세요.";
        statusMessage.classList.add('error');
        submitBtn.disabled = false;
    }
});
