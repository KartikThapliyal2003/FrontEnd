"use client"

import React from "react"
import Link from "next/link"
import PhoneAuth from "@/components/driver/PhoneAuth"

export default function DriverLogin() {
  return (
    <div>
      <PhoneAuth
        title="Driver Login"
        subtitle="Login with your phone number"
        isDriver={true}
        redirectPath="/driver/profile"
      />

      <div className="text-center mt-4">
        <p className="text-secondary-hover">
          Don&apos;t have an account?{" "}
          <Link
            href="/driver/register"
            className="text-secondary hover:text-secondary-hover font-medium"
          >
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}
