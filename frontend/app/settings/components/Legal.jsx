const Legal = () => {


return (
    <div className={`${styles.flex_middle_center}`}>
    <div className={`${styles.box_width} pt-[50px] pb-[100px]`}>
      <div className="flex flex-col gap-[34px]">
        {/* Breadcrumb */}
        <p
          className={`${styles.input_text} flex items-center text-dark-slate-blue`}
        >
          Home <FaChevronRight size={10} className="mx-1" />
          Terms And Condition
        </p>

        {/* Heading */}
        <h2 className={`${styles.heading_2} text-[36px] text-gray-800`}>
          FSBi Terms And Condition
        </h2>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
          1. Acceptance of Terms
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          By accessing or using FSBi’s website, services, or applications (collectively, the "Services"), you agree to be bound by these Terms and Conditions. Your continued use of the Services constitutes acceptance of any future updates or modifications to these Terms. If you do not agree, you must cease use immediately.
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
          2. Eligibility and Account Registration
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          You must be at least 18 years old to use the Services. By creating an account, you agree to provide accurate and current information, safeguard your login credentials, and take full responsibility for activities under your account. Accounts may not be shared, and commercial real estate transactions are prohibited unless explicitly permitted by FSBi.
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
         3. Services Overview
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          FSBi provides tools and resources to assist with real estate transactions but does not offer legal, financial, or professional advice. The Services may include advertisements tailored to your activity, as detailed in the Privacy Policy.
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
          4. Prohibited Activities
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          You agree not to misuse the Services. Prohibited actions include reverse engineering or scraping content, posting discriminatory/illegal material, spamming, impersonation, unauthorized redistribution of listings or agent profiles, and automated data collection. You may not use FSBi trademarks without permission or engage in activities that harm FSBi, its users, or third parties.
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
          5. Intellectual Property
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          All content, logos, software, and data on the Services are owned by FSBi or its licensors and protected by intellectual property laws. You may use the Services for personal or authorized professional purposes only. User-generated content (e.g., reviews, listings) must comply with laws, and FSBi reserves the right to remove violating material. To report copyright infringement, contact FSBi’s designated agent with details of the copyrighted work, location of infringing material, and your contact information.
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
        6. Fees, Payments, and Third-Party Services
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          Certain Services may require fees, which will be disclosed before purchase. The Services may include links to third-party tools (e.g., Google Maps, Stripe) governed by their own terms. FSBi is not responsible for third-party actions or content. By using referral services, you acknowledge FSBi may receive compensation for connecting you with professionals (e.g., agents, lenders).
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
        7. User Content and Feedback
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          You retain ownership of content you submit but grant FSBi a license to use, modify, and display it in connection with the Services. Feedback (e.g., suggestions, ideas) becomes FSBi’s property and may be used without compensation.
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
        8. Termination and Account Management
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          You may deactivate or delete your account at any time. FSBi reserves the right to suspend or terminate accounts for violations of these Terms. Upon termination, you remain responsible for unpaid fees.
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
        9. Disclaimers and Liability
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          The Services are provided "as is" without warranties of accuracy, reliability, or fitness for a purpose. FSBi disclaims liability for indirect, incidental, or punitive damages (e.g., data loss, unauthorized account access). Maximum liability is limited to fees paid in the past 12 months or $100, whichever is greater.
          </p>
        </div>

        <div>
          {/* Section Header */}
          <p
            className={`${styles.heading_4} text-[20px] text-gray-800 font-semibold`}
          >
        10. Legal Provisions
          </p>

          {/* Section Description */}
          <p className={`${styles.paragraph} text-[15px] text-gray-800`}>
          These Terms are governed by Arizona law, and disputes must be resolved in courts located in Phoenix, Arizona. You agree to indemnify FSBi against claims arising from your misuse of the Services. The Privacy Policy is incorporated into these Terms. FSBi may update these Terms at any time, and continued use after changes implies acceptance.
          </p>
        </div>                
      </div>
    </div>
  </div>

);


}

export default Legal;