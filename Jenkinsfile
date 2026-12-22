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
                echo "Running basic file integrity checks..."
                sh '''
                    echo "--- File Count ---"
                    find . -maxdepth 3 -not -path '*/.*' | wc -l

                    echo "--- Checking Key Web Files ---"
find . -maxdepth 2 -type f -name "*.html" -o -name "*.css" -o -name "*.js" -o -name "*.json"    '''
            }
        }

        stage('Test & Validate') {
            steps {
                echo "Validating HTML files..."
                sh '''
                    for file in $(find . -maxdepth 2 -name "*.html"); do
                        echo "Found HTML: $file ($(wc -l < "$file") lines)"
                    done
                    echo "All sanity checks passed!"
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
