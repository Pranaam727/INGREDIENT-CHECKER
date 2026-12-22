pipeline {
    agent any

    stages {
        stage('Inspect Workspace') {
            steps {
                echo "Listing files in build #${env.BUILD_NUMBER}..."
                sh '''
                    pwd
                    ls -la
                '''
            }
        }

        stage('Sanity Checks') {
            steps {
                echo "Running checks on the actual app folder..."
                sh '''
                    APP_DIR="./files/ingredient-checker/ingredient-checker"
                    echo "--- App Files ---"
                    find "$APP_DIR" -maxdepth 2 -type f -name "*.html" -o -name "*.css" -o -name "*.js" -o -name "*.json"
                '''
            }
        }
        stage('Test & Validate') {
            steps {
                echo "Validating HTML and JSON files..."
                sh '''
                    APP_DIR="./files/ingredient-checker/ingredient-checker"
                    test -f "$APP_DIR/index.html"
                    test -f "$APP_DIR/manifest.json"
                    echo "Found index.html ($(wc -l < "$APP_DIR/index.html") lines)"
                    echo "Checking JSON syntax with python3..."
                    for f in $(find "$APP_DIR" -name "*.json"); do
                        python3 -m json.tool "$f" > /dev/null && echo "Valid JSON: $f"
                    done
                '''
            }
        }
        stage('Deploy') {
            steps {
                echo "Deploying INGREDIENT-CHECKER to Nginx..."
                sh '''
                    rm -rf /var/www/html/*
                    cp -r ./files/ingredient-checker/ingredient-checker/* /var/www/html/
                    echo "Deployment completed Pranaam...!!!"
                '''
            }
        }

    }

    post {
        success {
            echo "Pipeline succeeded for ${env.JOB_NAME} #${env.BUILD_NUMBER}!"
        }
        failure {
            echo "Pipeline failed. Check the Console Output for details."
        }
        always {
            echo "Build finished at: ${new Date()}"
        }
    }
}
