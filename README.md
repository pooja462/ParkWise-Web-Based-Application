# \# ParkWise | Smart Parking Management System

# 

# A Full-Stack Web-Based Smart Parking Management Platform built to simplify parking operations through digital slot booking, QR-code-based check-in, automated booking management, and parking occupancy prediction.

# 

# \*\*Repository:\*\* https://github.com/pooja462/ParkWise-Web-Based-Application

# 

# \---

# 

# \## Overview

# 

# ParkWise is a web-based parking management application that provides a centralized platform for users, administrators, and parking officers to manage parking activities efficiently.

# 

# The system enables users to find and book parking slots, complete QR-based check-in, manage bookings, and calculate parking charges based on parking duration. It also includes automated booking management and parking occupancy prediction functionality.

# 

# \## Key Features

# 

# \- \*\*User Management:\*\* User registration, authentication, and account access.

# \- \*\*Parking Slot Booking:\*\* Book available parking slots through the application.

# \- \*\*QR Code Check-In:\*\* Generate and scan QR codes for booking verification.

# \- \*\*Booking Management:\*\* View bookings, check booking status, and manage cancellations.

# \- \*\*Automated No-Show Cancellation:\*\* Automatically cancel eligible bookings when users do not check in within the permitted time.

# \- \*\*Parking Fee Calculation:\*\* Calculate parking charges based on parking duration and hourly rates.

# \- \*\*Parking Check-Out:\*\* Complete parking sessions and update booking status.

# \- \*\*Admin Management:\*\* Administrative functionality for managing parking operations.

# \- \*\*Parking Officer Module:\*\* Supports parking-related verification and operations.

# \- \*\*Parking Occupancy Prediction:\*\* Provides parking prediction functionality.

# 

# \## Technology Stack

# 

# | Category | Technologies |

# |---|---|

# | Frontend | React.js, Vite, JavaScript, HTML5, CSS3 |

# | Backend | Java 17, Spring Boot |

# | Database | PostgreSQL |

# | Build Tool | Maven |

# | API Architecture | REST APIs |

# | QR Code Generation | ZXing |

# | QR Code Scanning | html5-qrcode |

# | Version Control | Git, GitHub |

# 

# \## System Architecture

# 

# The application follows a full-stack architecture:

# 

# ```text

# &#x20;        React.js Frontend

# &#x20;               |

# &#x20;               | REST API Requests

# &#x20;               |

# &#x20;        Spring Boot Backend

# &#x20;               |

# &#x20;               | Database Operations

# &#x20;               |

# &#x20;           PostgreSQL

# ```

# 

# \## Project Structure

# 

# ```text

# ParkWise-Web-Based-Application/

# │

# ├── ParkwiseFrontend/

# │   ├── public/

# │   ├── src/

# │   ├── package.json

# │   └── vite.config.js

# │

# ├── ParkWise-Backend-main/

# │   └── ParkWise\_system-main/

# │       ├── src/

# │       │   └── main/

# │       │       ├── java/

# │       │       └── resources/

# │       └── pom.xml

# │

# ├── .gitignore

# └── README.md

# ```

# 

# \## Installation and Setup

# 

# \### Prerequisites

# 

# Make sure the following tools are installed:

# 

# \- Java 17

# \- Node.js and npm

# \- PostgreSQL

# \- Maven

# \- Git

# 

# \### 1. Clone the Repository

# 

# ```bash

# git clone https://github.com/pooja462/ParkWise-Web-Based-Application.git

# ```

# 

# \### 2. Configure the Database

# 

# \- Create a PostgreSQL database.

# \- Configure the database connection in your local Spring Boot configuration.

# \- Set the required database credentials and JWT secret securely.

# \- Do not commit private credentials or secrets to GitHub.

# 

# \### 3. Run the Backend

# 

# Navigate to the backend project directory:

# 

# ```bash

# cd ParkWise-Backend-main/ParkWise\_system-main

# ```

# 

# Run the Spring Boot application using Maven:

# 

# ```bash

# mvn spring-boot:run

# ```

# 

# \### 4. Run the Frontend

# 

# Open another terminal:

# 

# ```bash

# cd ParkwiseFrontend

# ```

# 

# Install dependencies:

# 

# ```bash

# npm install

# ```

# 

# Start the development server:

# 

# ```bash

# npm run dev

# ```

# 

# Open the local URL displayed by Vite in your browser.

# 

# \## Security

# 

# \- Sensitive configuration values should be stored outside version control.

# \- Database credentials and JWT secrets should be configured through environment-specific settings.

# \- Production deployments should use secure configuration and appropriate CORS settings.

# 

# \## Future Enhancements

# 

# \- Online parking payment integration.

# \- Live parking availability updates.

# \- Advanced parking analytics and reporting.

# \- Cloud deployment and production monitoring.

# \- Improved mobile responsiveness.

# 

# \## Author

# 

# \*\*Full-Stack Project\*\*

# 

# Developed using React.js, Java, Spring Boot, and PostgreSQL.

# 

# \---

# 

# \*\*Project Repository:\*\* \[ParkWise – Smart Parking Management System](https://github.com/pooja462/ParkWise-Web-Based-Application)

