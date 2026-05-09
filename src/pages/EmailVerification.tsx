import React from "react";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

const EmailSent = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <Card className="w-full max-w-md p-6 shadow-lg rounded-2xl text-center space-y-4">
        
        <h2 className="text-2xl font-bold text-teal-600">
          📧 Email Sent
        </h2>

        <p className="text-gray-600">
          We’ve sent you a verification email.
        </p>

        <p className="text-sm text-gray-400">
          Please check your inbox and click the link to verify your account.
        </p>
        <Link to="/login">
        <button className="mt-4 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition">
          Go to Login
        </button>
</Link>
      </Card>
    </div>
  );
};

export default EmailSent;