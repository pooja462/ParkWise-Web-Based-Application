package com.example.traffic_management_system.ml;
import java.io.IOException;
import java.util.Collections;
import java.util.List;
import java.util.Random;

import org.tribuo.Model;
import org.tribuo.MutableDataset;
import org.tribuo.Example;
import org.tribuo.impl.ArrayExample;
import org.tribuo.regression.Regressor;
import org.tribuo.regression.RegressionFactory;
import org.tribuo.regression.evaluation.RegressionEvaluator;
import org.tribuo.regression.evaluation.RegressionEvaluation;
import org.tribuo.regression.sgd.linear.LinearSGDTrainer;
import org.tribuo.regression.sgd.objectives.SquaredLoss;
import org.tribuo.math.optimisers.AdaGrad;
import org.tribuo.provenance.SimpleDataSourceProvenance;

public class ParkingOccupancyModel {

    private static final String TARGET_NAME = "targetOccupancy";

    private final ParkingDataPreProcessor preProcessor;

    private Model<Regressor> model;

    public ParkingOccupancyModel() {
        this.preProcessor = new ParkingDataPreProcessor();
    }

    // Train and evaluate the regression model
    public void trainAndEvaluate() throws IOException {

        List<ParkingDataPreProcessor.TrainingRecord> records =
                preProcessor.createTrainingRecords();

        if (records.size() < 20) {
            throw new IllegalStateException(
                    "Not enough training records: " + records.size());
        }

        // Shuffle records with a fixed seed for reproducibility
        Collections.shuffle(records, new Random(42));

        int trainingSize = (int) (records.size() * 0.80);

        RegressionFactory factory = new RegressionFactory();

        MutableDataset<Regressor> trainDataset =
                new MutableDataset<>(
                        new SimpleDataSourceProvenance(
                                "Parking training data", factory),
                        factory
                );

        MutableDataset<Regressor> testDataset =
                new MutableDataset<>(
                        new SimpleDataSourceProvenance(
                                "Parking testing data", factory),
                        factory
                );

        for (int i = 0; i < records.size(); i++) {

            ParkingDataPreProcessor.TrainingRecord record =
                    records.get(i);

            Example<Regressor> example = createExample(
                    record.getCapacity(),
                    record.getCurrentOccupancy(),
                    record.getHour(),
                    record.getDayOfWeek(),
                    record.getTargetOccupancy()
            );

            if (i < trainingSize) {
                trainDataset.add(example);
            } else {
                testDataset.add(example);
            }
        }

        System.out.println("Training records: " + trainDataset.size());
        System.out.println("Testing records: " + testDataset.size());

        // Configure the regression trainer
        LinearSGDTrainer trainer = new LinearSGDTrainer(
                new SquaredLoss(),
                new AdaGrad(0.01),
                50,
                -1,
                1,
                42L
        );

        // Train the model
        model = trainer.train(trainDataset);

        System.out.println("Model training completed!");

        // Evaluate using unseen test records
        RegressionEvaluator evaluator = new RegressionEvaluator();

        RegressionEvaluation evaluation =
                evaluator.evaluate(model, testDataset);

        Regressor dimension =
                new Regressor(TARGET_NAME, Double.NaN);

        System.out.println("----- MODEL EVALUATION -----");

        System.out.println(
                "MAE: " + evaluation.mae(dimension));

        System.out.println(
                "RMSE: " + evaluation.rmse(dimension));

        System.out.println(
                "R2: " + evaluation.r2(dimension));
    }

    // Creates a Tribuo training or prediction example
    private Example<Regressor> createExample(
            int capacity,
            int currentOccupancy,
            int hour,
            int dayOfWeek,
            double targetOccupancy) {

        Regressor output =
                new Regressor(TARGET_NAME, targetOccupancy);

        String[] featureNames = {
                "capacity",
                "currentOccupancy",
                "hour",
                "dayOfWeek"
        };

        double[] featureValues = {
                capacity,
                currentOccupancy,
                hour,
                dayOfWeek
        };

        return new ArrayExample<>(
                output,
                featureNames,
                featureValues
        );
    }

    // Predict occupancy approximately one hour ahead
    public int predictOccupancy(
            int capacity,
            int currentOccupancy,
            int hour,
            int dayOfWeek) {

        if (model == null) {
            throw new IllegalStateException(
                    "Model is not trained yet!");
        }

        Example<Regressor> example = createExample(
                capacity,
                currentOccupancy,
                hour,
                dayOfWeek,
                Double.NaN
        );

        double prediction = model.predict(example)
                .getOutput()
                .getValues()[0];

        // Occupancy cannot be below zero or above capacity
        prediction = Math.max(0, Math.min(capacity, prediction));

        return (int) Math.round(prediction);
    }

    public int predictAvailableSlots(
            int capacity,
            int currentOccupancy,
            int hour,
            int dayOfWeek) {

        int predictedOccupancy = predictOccupancy(
                capacity,
                currentOccupancy,
                hour,
                dayOfWeek
        );

        return capacity - predictedOccupancy;
    }

    public double predictDemandPercentage(
            int capacity,
            int currentOccupancy,
            int hour,
            int dayOfWeek) {

        if (capacity <= 0) {
            throw new IllegalArgumentException(
                    "Capacity must be greater than zero");
        }

        int predictedOccupancy = predictOccupancy(
                capacity,
                currentOccupancy,
                hour,
                dayOfWeek
        );

        return (predictedOccupancy * 100.0) / capacity;
    }
}
