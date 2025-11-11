export const generateEmailTemplate = (
  title: string,
  message: string,
  footer: string = "Thank you for choosing Selar Clone."
) => {
  return `
    <div style="
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f8f9fa;
      padding: 40px 20px;
      margin: 0;
    ">
      <div style="
        max-width: 600px;
        margin: 0 auto;
        background: white;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(90, 11, 77, 0.1);
      ">
        <!-- Header -->
        <div style="
          background: linear-gradient(135deg, #5a0b4d 0%, #7a1560 100%);
          padding: 30px;
          text-align: center;
        ">
          <h1 style="
            color: white;
            margin: 0;
            font-size: 28px;
            font-weight: 600;
            letter-spacing: -0.5px;
          ">Selar Clone</h1>
        </div>

        <!-- Body -->
        <div style="padding: 40px 30px;">
          <h2 style="
            color: #333;
            font-size: 22px;
            margin-bottom: 20px;
            font-weight: 500;
          ">${title}</h2>
          
          <div style="
            font-size: 16px; 
            color: #555; 
            line-height: 1.6;
            margin-bottom: 30px;
          ">
            ${message}
          </div>
        </div>

        <!-- Footer -->
        <div style="
          background: #f8f9fa;
          padding: 20px 30px;
          text-align: center;
          border-top: 1px solid #e9ecef;
        ">
          <p style="
            margin: 0;
            font-size: 14px;
            color: #6c757d;
          ">${footer}</p>
          <p style="
            margin: 10px 0 0 0;
            font-size: 12px;
            color: #adb5bd;
          ">© ${new Date().getFullYear()} Selar Clone. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
};
