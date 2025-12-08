import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Section,
  Text,
} from "@react-email/components";
import type { CSSProperties } from "react";

interface WelcomeEmailProps {
  name: string;
}

export const WelcomeEmail = ({ name }: WelcomeEmailProps) => (
  <Html>
    <Head />
    <Body style={main}>
      <Container style={container}>
        <Text style={heading}>Hi {name},</Text>
        <Text style={paragraph}>
          Welcome to Frieren, the community platform that helps you discover
          discussions you love and connect with people who share your interests.
        </Text>
        <Section style={body}>
          <Button style={button} href="https://frieren.com">
            Get started
          </Button>
        </Section>
        <Text style={paragraph}>
          Best,
          <br />
          The Frieren team
        </Text>
        <Hr style={hr} />
        <Text style={footer}>Jaipur, Rajasthan</Text>
      </Container>
    </Body>
  </Html>
);

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 25px 48px",
};

const body = {
  margin: "24px 0",
};

const heading = {
  fontSize: "28px",
  fontWeight: "bold",
  marginTop: "48px",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
};

const button: CSSProperties = {
  backgroundColor: "#FF6363",
  borderRadius: "3px",
  color: "#ffffff",
  fontSize: "16px",
  textDecoration: "none",
  textAlign: "center",
  display: "block",
  padding: "12px",
};

const hr = {
  borderColor: "#dddddd",
  marginTop: "48px",
};

const footer = {
  color: "#8898aa",
  fontSize: "12px",
  marginLeft: "4px",
};
