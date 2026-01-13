/**
 * 학생 과제 제출 프로그램 - Google Apps Script
 * 이 코드를 Google Apps Script 에디터(https://script.google.com/)에 붙여넣고 배포하세요.
 */

function doPost(e) {
  try {
    // 1. 요청 데이터 파싱
    var data = JSON.parse(e.postData.contents);
    var studentName = data.name;
    var filename = data.filename;
    var fileContent = data.fileContent; // Base64 encoded string
    var mimeType = data.mimeType;
    
    // 2. 저장할 폴더 ID (여기를 수정하세요!)
    // 과제제출/요청사항.md 에 있는 링크의 폴더 ID 부분입니다.
    // https://drive.google.com/drive/folders/19QvcTSBWiF2WreXGm9swjM-MghayuQjJ?usp=sharing
    var FOLDER_ID = "19QvcTSBWiF2WreXGm9swjM-MghayuQjJ"; 
    
    var folder = DriveApp.getFolderById(FOLDER_ID);
    
    // 3. 파일 생성 (Base64 디코딩)
    var decodedHelper = Utilities.base64Decode(fileContent);
    var blob = Utilities.newBlob(decodedHelper, mimeType, studentName + "_" + filename); // 파일명에 학생 이름 추가
    var file = folder.createFile(blob);
    
    // 4. 성공 응답
    return ContentService.createTextOutput(JSON.stringify({
      "result": "success",
      "filename": file.getName(),
      "fileUrl": file.getUrl()
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // 5. 에러 응답
    return ContentService.createTextOutput(JSON.stringify({
      "result": "error",
      "error": error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
