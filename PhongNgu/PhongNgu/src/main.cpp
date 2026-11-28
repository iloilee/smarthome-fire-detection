#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <PubSubClient.h>
#include <Keypad.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <ESP32Servo.h>
#include "RTClib.h"
#define DHTPIN 15
#define DHTTYPE DHT22
#define BUZZER_PIN 14
#define REM_OPEN 120
#define REM_CLOSE 60
RTC_DS1307 rtc;
const float TEMP_THRESHOLD = 45.0;
const float HUMI_THRESHOLD = 80.0;
Servo quat;
Servo rem;
bool emergencyEvac = false;
bool quatBat = false;
int servoGoc = 0;
bool servoHuong = true;
unsigned long lastServoMove = 0;
const long servoInterval = 15;
LiquidCrystal_I2C lcd(0x27, 20, 4);
const char* ssid = "Wokwi-GUEST";
const char* password = "";
const char* mqttServer = "broker.emqx.io";
const int mqttPort = 1883;
const char* mqttTopic = "ANUBIS_IOT/PHONGNGU";
const char* mqttEmergencyTopic = "ANUBIS_IOT/EMERGENCY";
const char* mqttID = "phongngu001-fbsuid-jhweg-sdfjw-23jf92-76uwt";
// Doi sang http://localhost/webIOT/GetPhongNgu.php neu chay local XAMPP
String baseURL = "https://iot.anubis.id.vn/GetPhongNgu.php";
const int led1 = 27; 
const int led2 = 0;  
float lastTemp = NAN;
float lastHumi = NAN;
unsigned long lastPublishTime = 0;
const long publishInterval = 3000; // 3 giây publish
DHT dht(DHTPIN, DHTTYPE);
WiFiClient espClient;
PubSubClient mqttClient(espClient);
unsigned long lastHttpTime = 0;
const long httpInterval = 10000;
// ========== Keypad setup ==========
#define row_num 4
#define col_num 4
char keys[row_num][col_num] = {
{'1', '2', '3', 'A'},
{'4', '5', '6', 'B'},
{'7', '8', '9', 'C'},
{'*', '0', '#', 'D'}};
byte row_pins[row_num] = {19, 18, 5, 17};
byte col_pins[col_num] = {16, 4, 2, 15};
Keypad mykeypad = Keypad(makeKeymap(keys), row_pins, col_pins, row_num, col_num);
String inputPassword = "";

void callback(char *topic, byte *message, unsigned int length) {
  String msg;
  for (int i = 0; i < length; i++) {msg += (char)message[i];}
  if (msg == "BATDENPHONGNGU"){digitalWrite(led1, HIGH);}
  else if (msg == "TATDENPHONGNGU"){digitalWrite(led1, LOW);}
  else if (msg == "BATMAYLANHPHONGNGU"){digitalWrite(led2, HIGH);}
  else if (msg == "TATMAYLANHPHONGNGU"){digitalWrite(led2, LOW);}
  else if (msg == "BATQUATPHONGNGU") {quatBat = true;}
  else if (msg == "TATQUATPHONGNGU") {quatBat = false; quat.write(90);}
  else if (msg == "MOREMPHONGNGU") {rem.write(REM_OPEN);}
  else if (msg == "DONGREMPHONGNGU") {rem.write(REM_CLOSE);}
  else if (msg == "EVACUATE") {
    emergencyEvac = true;
    rem.write(REM_OPEN);
    digitalWrite(led2, LOW);
    digitalWrite(BUZZER_PIN, HIGH);
  } else if (msg == "CLEAR") {
    emergencyEvac = false;
    digitalWrite(BUZZER_PIN, LOW);
  }
}
void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid,password);
  while(WiFi.status() != WL_CONNECTED) {delay(500); Serial.print(".");}
  Serial.println("\nWiFi connected!"); 
  Serial.println(WiFi.localIP()); 
}
void reconnectMQTT() {
  while (!mqttClient.connected())
  {
    Serial.print("Connecting to MQTT...");
    if (mqttClient.connect(mqttID))
    {
      Serial.println("connected!");
      mqttClient.subscribe(mqttTopic);
      mqttClient.subscribe(mqttEmergencyTopic);
    }
    else
    {
      Serial.print("Failed, rc=");
      Serial.print(mqttClient.state());
      Serial.println(" try again in 5 seconds.");
      delay(5000);
    }
  }
}
void handleSensorAndPublish() {
  float humi = dht.readHumidity();
  float temp = dht.readTemperature();
  if (isnan(temp) || isnan(humi)) {
    Serial.println("Lỗi cảm biến!");
    lcd.clear();
    lcd.setCursor(2,0); lcd.print("LOI CAM BIEN");
    lcd.setCursor(1,1); lcd.print("KIEM TRA CAM BIEN");
    return;
  }
  lcd.setCursor(0,1); lcd.print("-Nhiet do: " + String(temp) + " C   ");
  lcd.setCursor(0,2); lcd.print("-Do am:    " + String(humi) + " %   ");
  // ==== CẢNH BÁO BẰNG BUZZER (Khong bao dong gia theo do am) ====
  if (emergencyEvac || temp > TEMP_THRESHOLD) {
    digitalWrite(BUZZER_PIN, HIGH);   
    lcd.setCursor(0,1);
    lcd.print("!! SO TAN KHAN !!   ");
    lcd.setCursor(0,2);
    lcd.print("REM: MO | MAYLANH:0 ");
    lcd.setCursor(0,3);
    lcd.print("Kiem tra Phong Bep! ");
    Serial.println("!!! CANH BAO KHAN CAP / SO TAN !!!");
  } else {
    digitalWrite(BUZZER_PIN, LOW);
    lcd.setCursor(0,3);
    lcd.print("                    ");
  }
  // Kiểm tra điều kiện publish: thay đổi dữ liệu hoặc hết interval
  if ((temp != lastTemp || humi != lastHumi) || millis() - lastPublishTime >= publishInterval) { 
    lastTemp = temp;
    lastHumi = humi;
    lastPublishTime = millis();
    String payload = "{";
    payload += "\"temp\":" + String(temp,1) + ",";
    payload += "\"humi\":" + String(humi,1);
    payload += "}";
    if (mqttClient.connected()) {
    mqttClient.publish(mqttTopic, payload.c_str());
    Serial.println("Published: " + payload);
    }
  }
  DateTime now = rtc.now();
  lcd.setCursor(2, 0);
  lcd.print(now.hour());
  lcd.print(":");
  if (now.minute() < 10)
  lcd.print("0");     
  lcd.print(now.minute());
  lcd.print(" Phong Ngu   ");
}
void verifyPassword(String pass){
  if (WiFi.status() == WL_CONNECTED)
  {
    HTTPClient http;
    String url = baseURL + "?pass=" + pass; 
    http.begin(url);
    int httpCode = http.GET();
    if (httpCode > 0)
    {
      String response = http.getString();
      Serial.println("Phản hồi từ server: " + response);
      if (response.indexOf("OK") >= 0)
      {Serial.println("Mật khẩu đúng!");}
      else
      {Serial.println("Mật khẩu sai!");}
    }
    else
    {Serial.println("HTTP lỗi khi kiểm tra mật khẩu");} http.end();
  }
  else
  {Serial.println("Không có kết nối WiFi.");}
}
void setup() {
  Serial.begin(9600);
  dht.begin();
  pinMode(led1, OUTPUT);
  pinMode(led2, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);
  connectWiFi();
  mqttClient.setServer(mqttServer, mqttPort);
  mqttClient.setCallback(callback);
  lcd.init();       
  lcd.backlight();  
  lcd.setCursor(2, 1);
  lcd.print("....Khoi dong....");
  lcd.setCursor(2, 2);
  lcd.print("....Khoi dong....");   
  quat.attach(26); 
  quat.write(90);
  rem.attach(25); 
  rem.write(REM_CLOSE);
    if (!rtc.begin()) {
  Serial.println("Không tìm thấy module RTC!");
  } else {
    if (!rtc.isrunning()) {
      Serial.println("RTC chưa chạy, thiết lập lại thời gian...");
      rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
    }
    Serial.println("RTC OK!");
  }
}
void loop() {
  if (!mqttClient.connected()) {reconnectMQTT();} mqttClient.loop();
  if (millis() - lastHttpTime >= httpInterval)
  {
    float temp = dht.readTemperature();
    float humi = dht.readHumidity();
    if (!isnan(temp) && !isnan(humi) && WiFi.status() == WL_CONNECTED)
    {
      HTTPClient http;
      String url = baseURL + "?temp=" + String(temp) + "&humi=" + String(humi); 
      http.begin(url);
      int httpCode = http.GET();
      if (httpCode > 0)
      {String payload = http.getString(); Serial.println("HTTP Response: " + payload);}
      else 
      {Serial.println("HTTP request failed");}
      http.end();
    }
    else {Serial.println("Sensor error or WiFi disconnected");}
    lastHttpTime = millis();
  }
  char key = mykeypad.getKey();
  if (key)
  {
    if (key == '#')
    {
      if (inputPassword.length() > 0)
      {
        Serial.println("Gửi mật khẩu:" + inputPassword);
        verifyPassword(inputPassword);
      }
      else
      {Serial.println("Chưa nhập mật khẩu");} inputPassword = "";
    }
    else if (key == '*') 
    {
      inputPassword = "";
      Serial.println("Đã xoá mật khẩu");
    }
    else 
    {
      inputPassword += key;
      Serial.println("Nhập:" + inputPassword);
    }
  }
  handleSensorAndPublish();
  if (quatBat && millis() - lastServoMove >= servoInterval) {
    lastServoMove = millis();
    if (servoHuong) {servoGoc+=3;}
    else {servoGoc-=3;}
    if (servoGoc >= 120) servoHuong = false;
    if (servoGoc <= 60) servoHuong = true;
    quat.write(servoGoc);
  }
  DateTime now = rtc.now();
  int hour = now.hour();
  if (hour >= 23 && digitalRead(led1) == LOW) {
    digitalWrite(led1, HIGH);
    Serial.println("AutoMode: Sau 17h, bật đèn phòng ngủ.");
  }
}
